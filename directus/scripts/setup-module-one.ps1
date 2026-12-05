param(
  [string]$BaseUrl = 'http://localhost:8055',
  [string]$AdminEmail = 'admin@x2idoc.com',
  [Parameter(Mandatory = $true)]
  [string]$AdminPassword
)

$ErrorActionPreference = 'Stop'

function ConvertTo-BodyJson {
  param([Parameter(Mandatory = $true)]$Value)
  return $Value | ConvertTo-Json -Depth 30 -Compress
}

function Invoke-Directus {
  param(
    [Parameter(Mandatory = $true)][ValidateSet('GET', 'POST', 'PATCH')][string]$Method,
    [Parameter(Mandatory = $true)][string]$Path,
    $Body = $null,
    [switch]$AllowNotFound
  )

  $request = @{
    Uri = "$BaseUrl$Path"
    Method = $Method
    Headers = @{ Authorization = "Bearer $script:AccessToken" }
    UseBasicParsing = $true
  }

  if ($null -ne $Body) {
    $request.ContentType = 'application/json'
    $request.Body = ConvertTo-BodyJson -Value $Body
  }

  try {
    return Invoke-RestMethod @request
  }
  catch {
    if ($AllowNotFound -and $_.Exception.Response -and [int]$_.Exception.Response.StatusCode -eq 404) {
      return $null
    }
    throw
  }
}

function Ensure-Collection {
  param(
    [Parameter(Mandatory = $true)][string]$Name,
    [Parameter(Mandatory = $true)][string]$Icon,
    [Parameter(Mandatory = $true)][string]$Note,
    [string]$DisplayTemplate = $null,
    [string]$Group = 'module_1_content',
    [switch]$Folder
  )

  $collections = (Invoke-Directus -Method GET -Path '/collections').data
  if ($collections.collection -contains $Name) {
    Write-Host "Collection exists: $Name"
    return
  }

  $meta = @{
    icon = $Icon
    note = $Note
    hidden = $false
    singleton = $false
    collapse = 'open'
  }

  if ($DisplayTemplate) { $meta.display_template = $DisplayTemplate }
  if (-not $Folder -and $Group) { $meta.group = $Group }

  $body = @{
    collection = $Name
    meta = $meta
    schema = if ($Folder) { $null } else { @{} }
  }

  Invoke-Directus -Method POST -Path '/collections' -Body $body | Out-Null
  Write-Host "Created collection: $Name"
}

function Ensure-Field {
  param(
    [Parameter(Mandatory = $true)][string]$Collection,
    [Parameter(Mandatory = $true)][string]$Field,
    [Parameter(Mandatory = $true)][string]$Type,
    [Parameter(Mandatory = $true)][string]$Interface,
    [bool]$Required = $false,
    [string]$Width = 'full',
    [string]$Note = $null,
    $DefaultValue = $null,
    [bool]$Unique = $false,
    $Options = $null,
    [string[]]$Special = @()
  )

  $fields = (Invoke-Directus -Method GET -Path "/fields/$Collection").data
  if ($fields.field -contains $Field) {
    return
  }

  $meta = @{
    interface = $Interface
    required = $Required
    width = $Width
    special = $Special
  }
  if ($Note) { $meta.note = $Note }
  if ($null -ne $Options) { $meta.options = $Options }

  $schema = @{
    is_nullable = -not $Required
    is_unique = $Unique
  }
  if ($null -ne $DefaultValue) { $schema.default_value = $DefaultValue }

  $body = @{
    field = $Field
    type = $Type
    meta = $meta
    schema = $schema
  }

  Invoke-Directus -Method POST -Path "/fields/$Collection" -Body $body | Out-Null
  Write-Host "Created field: $Collection.$Field"
}

function Ensure-RelationField {
  param(
    [Parameter(Mandatory = $true)][string]$Collection,
    [Parameter(Mandatory = $true)][string]$Field,
    [Parameter(Mandatory = $true)][string]$RelatedCollection,
    [string]$Type = 'integer',
    [bool]$Required = $true,
    [string]$OnDelete = 'CASCADE'
  )

  $fields = (Invoke-Directus -Method GET -Path "/fields/$Collection").data
  if (-not ($fields.field -contains $Field)) {
    $fieldBody = @{
      field = $Field
      type = $Type
      meta = @{
        interface = 'select-dropdown-m2o'
        display = 'related-values'
        required = $Required
        width = 'half'
        special = @('m2o')
      }
      schema = @{
        is_nullable = -not $Required
        foreign_key_table = $RelatedCollection
        foreign_key_column = 'id'
      }
    }
    Invoke-Directus -Method POST -Path "/fields/$Collection" -Body $fieldBody | Out-Null
    Write-Host "Created relation field: $Collection.$Field"
  }

  $relations = (Invoke-Directus -Method GET -Path '/relations').data
  $existing = $relations | Where-Object {
    $_.meta.many_collection -eq $Collection -and $_.meta.many_field -eq $Field
  }

  if (-not $existing) {
    $relationBody = @{
      collection = $Collection
      field = $Field
      related_collection = $RelatedCollection
      meta = @{
        many_collection = $Collection
        many_field = $Field
        one_collection = $RelatedCollection
        one_field = $null
        one_deselect_action = if ($Required) { 'delete' } else { 'nullify' }
      }
      schema = @{ on_delete = $OnDelete }
    }
    Invoke-Directus -Method POST -Path '/relations' -Body $relationBody | Out-Null
    Write-Host "Created relation: $Collection.$Field -> $RelatedCollection.id"
  }
}

function Get-FirstItem {
  param(
    [Parameter(Mandatory = $true)][string]$Collection,
    [Parameter(Mandatory = $true)][string]$Field,
    [Parameter(Mandatory = $true)][string]$Value
  )

  $encodedValue = [Uri]::EscapeDataString($Value)
  $result = Invoke-Directus -Method GET -Path "/items/$Collection`?filter[$Field][_eq]=$encodedValue&limit=1"
  return $result.data | Select-Object -First 1
}

function Ensure-Item {
  param(
    [Parameter(Mandatory = $true)][string]$Collection,
    [Parameter(Mandatory = $true)][string]$KeyField,
    [Parameter(Mandatory = $true)][string]$KeyValue,
    [Parameter(Mandatory = $true)]$Body
  )

  $existing = Get-FirstItem -Collection $Collection -Field $KeyField -Value $KeyValue
  if ($existing) {
    return $existing
  }

  $created = Invoke-Directus -Method POST -Path "/items/$Collection" -Body $Body
  Write-Host "Created item: $Collection [$KeyValue]"
  return $created.data
}

$loginBody = @{ email = $AdminEmail; password = $AdminPassword }
$loginResult = Invoke-RestMethod -Uri "$BaseUrl/auth/login" -Method Post -ContentType 'application/json' -Body (ConvertTo-BodyJson -Value $loginBody) -UseBasicParsing
$script:AccessToken = $loginResult.data.access_token

if (-not $script:AccessToken) {
  throw 'Directus login succeeded without returning an access token.'
}

Write-Host "Connected to Directus at $BaseUrl"

Ensure-Collection -Name 'module_1_content' -Icon 'school' -Note 'Module 1 learning-experience content model.' -Folder
Ensure-Collection -Name 'learning_modules' -Icon 'view_module' -Note 'Learning-module metadata and publishing state.' -DisplayTemplate '{{code}} - {{title}}'
Ensure-Collection -Name 'learning_objectives' -Icon 'checklist' -Note 'Ordered learning objectives for each module.' -DisplayTemplate '{{objective}}'
Ensure-Collection -Name 'module_stages' -Icon 'route' -Note 'Ordered interactive stages within a learning module.' -DisplayTemplate '{{code}} - {{title}}'
Ensure-Collection -Name 'stage_blocks' -Icon 'widgets' -Note 'Reusable narrative, concept, decision, media and interaction blocks.' -DisplayTemplate '{{block_type}} - {{title}}'
Ensure-Collection -Name 'interaction_options' -Icon 'rule' -Note 'Choices and feedback for decision-based stage blocks.' -DisplayTemplate '{{option_text}}'
Ensure-Collection -Name 'engineering_assets' -Icon 'precision_manufacturing' -Note 'Controlled 3D models, drawings, BOMs, reports and procedures.' -DisplayTemplate '{{asset_code}} - {{title}}'
Ensure-Collection -Name 'hotspots' -Icon 'location_searching' -Note '2D, 3D and AR hotspot configuration.' -DisplayTemplate '{{hotspot_code}} - {{label}}'
Ensure-Collection -Name 'inspection_requirements' -Icon 'fact_check' -Note 'Controlled requirements needed to support an inspection decision.' -DisplayTemplate '{{requirement_code}} - {{title}}'

$statusOptions = @{
  choices = @(
    @{ text = 'Draft'; value = 'draft'; color = '#F59E0B' },
    @{ text = 'Review'; value = 'review'; color = '#8B5CF6' },
    @{ text = 'Published'; value = 'published'; color = '#10B981' }
  )
}

$experienceOptions = @{
  choices = @(
    @{ text = 'Story'; value = 'story' },
    @{ text = 'Matching'; value = 'matching' },
    @{ text = 'Evidence Investigation'; value = 'evidence-investigation' },
    @{ text = '3D / AR Inspection'; value = '3d-inspection' },
    @{ text = 'Sequence'; value = 'sequence' },
    @{ text = 'Career Discovery'; value = 'career-discovery' },
    @{ text = 'Final Challenge'; value = 'final-challenge' }
  )
}

$blockOptions = @{
  choices = @(
    @{ text = 'Story Scene'; value = 'story-scene' },
    @{ text = 'Concept Reveal'; value = 'concept-reveal' },
    @{ text = 'Information Card'; value = 'information-card' },
    @{ text = 'Decision'; value = 'decision' },
    @{ text = 'Hotspot Activity'; value = 'hotspot-activity' },
    @{ text = 'Evidence Viewer'; value = 'evidence-viewer' },
    @{ text = 'Matching Activity'; value = 'matching-activity' },
    @{ text = 'Reflection'; value = 'reflection' },
    @{ text = 'Transition'; value = 'transition' }
  )
}

$assetTypeOptions = @{
  choices = @(
    @{ text = 'Image'; value = 'image' },
    @{ text = 'PDF'; value = 'pdf' },
    @{ text = 'CSV'; value = 'csv' },
    @{ text = 'GLB'; value = 'glb' },
    @{ text = 'Drawing'; value = 'drawing' },
    @{ text = 'BOM'; value = 'bom' },
    @{ text = 'Test Report'; value = 'test-report' },
    @{ text = 'Procedure'; value = 'procedure' },
    @{ text = 'AR Asset'; value = 'ar-asset' }
  )
}

# Learning modules
Ensure-Field -Collection 'learning_modules' -Field 'code' -Type 'string' -Interface 'input' -Required $true -Width 'half' -Unique $true
Ensure-Field -Collection 'learning_modules' -Field 'slug' -Type 'string' -Interface 'input' -Required $true -Width 'half' -Unique $true
Ensure-Field -Collection 'learning_modules' -Field 'title' -Type 'string' -Interface 'input' -Required $true
Ensure-Field -Collection 'learning_modules' -Field 'summary' -Type 'text' -Interface 'input-multiline'
Ensure-Field -Collection 'learning_modules' -Field 'audience' -Type 'string' -Interface 'input'
Ensure-Field -Collection 'learning_modules' -Field 'estimated_minutes' -Type 'integer' -Interface 'input' -DefaultValue 35 -Width 'half'
Ensure-Field -Collection 'learning_modules' -Field 'version' -Type 'string' -Interface 'input' -DefaultValue '0.1' -Width 'half'
Ensure-Field -Collection 'learning_modules' -Field 'status' -Type 'string' -Interface 'select-dropdown' -Required $true -DefaultValue 'draft' -Options $statusOptions -Width 'half'
Ensure-Field -Collection 'learning_modules' -Field 'sort_order' -Type 'integer' -Interface 'input' -DefaultValue 1 -Width 'half'
Ensure-RelationField -Collection 'learning_modules' -Field 'thumbnail' -RelatedCollection 'directus_files' -Type 'uuid' -Required $false -OnDelete 'SET NULL'

# Learning objectives
Ensure-RelationField -Collection 'learning_objectives' -Field 'module' -RelatedCollection 'learning_modules'
Ensure-Field -Collection 'learning_objectives' -Field 'objective' -Type 'text' -Interface 'input-multiline' -Required $true
Ensure-Field -Collection 'learning_objectives' -Field 'sort_order' -Type 'integer' -Interface 'input' -Required $true -Width 'half'

# Module stages
Ensure-RelationField -Collection 'module_stages' -Field 'module' -RelatedCollection 'learning_modules'
Ensure-Field -Collection 'module_stages' -Field 'stage_number' -Type 'integer' -Interface 'input' -Required $true -Width 'half'
Ensure-Field -Collection 'module_stages' -Field 'code' -Type 'string' -Interface 'input' -Required $true -Unique $true -Width 'half'
Ensure-Field -Collection 'module_stages' -Field 'title' -Type 'string' -Interface 'input' -Required $true
Ensure-Field -Collection 'module_stages' -Field 'eyebrow' -Type 'string' -Interface 'input'
Ensure-Field -Collection 'module_stages' -Field 'introduction' -Type 'text' -Interface 'input-multiline'
Ensure-Field -Collection 'module_stages' -Field 'experience_type' -Type 'string' -Interface 'select-dropdown' -Required $true -Options $experienceOptions
Ensure-Field -Collection 'module_stages' -Field 'estimated_minutes' -Type 'integer' -Interface 'input' -DefaultValue 5 -Width 'half'
Ensure-Field -Collection 'module_stages' -Field 'completion_rule' -Type 'json' -Interface 'input-code' -Options @{ language = 'json' }
Ensure-Field -Collection 'module_stages' -Field 'sort_order' -Type 'integer' -Interface 'input' -Required $true -Width 'half'
Ensure-Field -Collection 'module_stages' -Field 'status' -Type 'string' -Interface 'select-dropdown' -Required $true -DefaultValue 'draft' -Options $statusOptions -Width 'half'

# Stage blocks
Ensure-RelationField -Collection 'stage_blocks' -Field 'stage' -RelatedCollection 'module_stages'
Ensure-Field -Collection 'stage_blocks' -Field 'block_code' -Type 'string' -Interface 'input' -Required $true -Unique $true -Width 'half'
Ensure-Field -Collection 'stage_blocks' -Field 'block_type' -Type 'string' -Interface 'select-dropdown' -Required $true -Options $blockOptions -Width 'half'
Ensure-Field -Collection 'stage_blocks' -Field 'title' -Type 'string' -Interface 'input'
Ensure-Field -Collection 'stage_blocks' -Field 'body' -Type 'text' -Interface 'input-rich-text-html'
Ensure-Field -Collection 'stage_blocks' -Field 'instruction' -Type 'text' -Interface 'input-multiline'
Ensure-RelationField -Collection 'stage_blocks' -Field 'media' -RelatedCollection 'directus_files' -Type 'uuid' -Required $false -OnDelete 'SET NULL'
Ensure-Field -Collection 'stage_blocks' -Field 'sort_order' -Type 'integer' -Interface 'input' -Required $true -Width 'half'
Ensure-Field -Collection 'stage_blocks' -Field 'configuration' -Type 'json' -Interface 'input-code' -Options @{ language = 'json' }
Ensure-Field -Collection 'stage_blocks' -Field 'status' -Type 'string' -Interface 'select-dropdown' -Required $true -DefaultValue 'draft' -Options $statusOptions -Width 'half'

# Interaction options
Ensure-RelationField -Collection 'interaction_options' -Field 'stage_block' -RelatedCollection 'stage_blocks'
Ensure-Field -Collection 'interaction_options' -Field 'option_code' -Type 'string' -Interface 'input' -Required $true -Unique $true -Width 'half'
Ensure-Field -Collection 'interaction_options' -Field 'option_text' -Type 'string' -Interface 'input' -Required $true
Ensure-Field -Collection 'interaction_options' -Field 'option_value' -Type 'string' -Interface 'input' -Required $true
Ensure-Field -Collection 'interaction_options' -Field 'is_correct' -Type 'boolean' -Interface 'boolean' -DefaultValue $false -Width 'half'
Ensure-Field -Collection 'interaction_options' -Field 'correct_feedback' -Type 'text' -Interface 'input-multiline'
Ensure-Field -Collection 'interaction_options' -Field 'incorrect_feedback' -Type 'text' -Interface 'input-multiline'
Ensure-Field -Collection 'interaction_options' -Field 'sort_order' -Type 'integer' -Interface 'input' -Required $true -Width 'half'

# Engineering assets
Ensure-RelationField -Collection 'engineering_assets' -Field 'stage' -RelatedCollection 'module_stages'
Ensure-Field -Collection 'engineering_assets' -Field 'asset_code' -Type 'string' -Interface 'input' -Required $true -Unique $true -Width 'half'
Ensure-Field -Collection 'engineering_assets' -Field 'title' -Type 'string' -Interface 'input' -Required $true
Ensure-Field -Collection 'engineering_assets' -Field 'asset_type' -Type 'string' -Interface 'select-dropdown' -Required $true -Options $assetTypeOptions -Width 'half'
Ensure-RelationField -Collection 'engineering_assets' -Field 'file' -RelatedCollection 'directus_files' -Type 'uuid' -Required $false -OnDelete 'SET NULL'
Ensure-Field -Collection 'engineering_assets' -Field 'source_url' -Type 'string' -Interface 'input' -Note 'Temporary local or remote URL used until the asset is uploaded to Directus.'
Ensure-Field -Collection 'engineering_assets' -Field 'revision' -Type 'string' -Interface 'input' -Width 'half'
Ensure-Field -Collection 'engineering_assets' -Field 'part_number' -Type 'string' -Interface 'input' -Width 'half'
Ensure-Field -Collection 'engineering_assets' -Field 'is_simulated' -Type 'boolean' -Interface 'boolean' -DefaultValue $false -Width 'half'
Ensure-Field -Collection 'engineering_assets' -Field 'description' -Type 'text' -Interface 'input-multiline'
Ensure-Field -Collection 'engineering_assets' -Field 'sort_order' -Type 'integer' -Interface 'input' -Required $true -Width 'half'

# Hotspots
Ensure-RelationField -Collection 'hotspots' -Field 'stage_block' -RelatedCollection 'stage_blocks'
Ensure-Field -Collection 'hotspots' -Field 'hotspot_code' -Type 'string' -Interface 'input' -Required $true -Unique $true -Width 'half'
Ensure-Field -Collection 'hotspots' -Field 'label' -Type 'string' -Interface 'input' -Required $true
Ensure-Field -Collection 'hotspots' -Field 'component_id' -Type 'string' -Interface 'input' -Note 'Stable BOM/GLB/AR component identifier.'
Ensure-Field -Collection 'hotspots' -Field 'position_x' -Type 'float' -Interface 'input' -Width 'half'
Ensure-Field -Collection 'hotspots' -Field 'position_y' -Type 'float' -Interface 'input' -Width 'half'
Ensure-Field -Collection 'hotspots' -Field 'position_z' -Type 'float' -Interface 'input' -Width 'half'
Ensure-Field -Collection 'hotspots' -Field 'action_type' -Type 'string' -Interface 'input' -Width 'half'
Ensure-Field -Collection 'hotspots' -Field 'instruction' -Type 'text' -Interface 'input-multiline'
Ensure-Field -Collection 'hotspots' -Field 'success_feedback' -Type 'text' -Interface 'input-multiline'
Ensure-RelationField -Collection 'hotspots' -Field 'related_asset' -RelatedCollection 'engineering_assets' -Required $false -OnDelete 'SET NULL'
Ensure-Field -Collection 'hotspots' -Field 'sort_order' -Type 'integer' -Interface 'input' -Required $true -Width 'half'

# Inspection requirements
Ensure-RelationField -Collection 'inspection_requirements' -Field 'stage' -RelatedCollection 'module_stages'
Ensure-Field -Collection 'inspection_requirements' -Field 'requirement_code' -Type 'string' -Interface 'input' -Required $true -Unique $true -Width 'half'
Ensure-Field -Collection 'inspection_requirements' -Field 'title' -Type 'string' -Interface 'input' -Required $true
Ensure-Field -Collection 'inspection_requirements' -Field 'details' -Type 'text' -Interface 'input-multiline' -Required $true
Ensure-Field -Collection 'inspection_requirements' -Field 'sort_order' -Type 'integer' -Interface 'input' -Required $true -Width 'half'

$module = Ensure-Item -Collection 'learning_modules' -KeyField 'code' -KeyValue 'MOD-01' -Body @{
  code = 'MOD-01'
  slug = 'introduction-to-technical-documentation'
  title = 'Introduction to Technical Documentation'
  summary = 'A story-led introduction that moves from a familiar bike breakdown to controlled engineering information for a centrifugal pump.'
  audience = 'Mechanical, aerospace and AME students new to technical publications'
  estimated_minutes = 35
  version = '0.1'
  status = 'draft'
  sort_order = 1
}

$objectives = @(
  'Understand what technical documentation is and why it is important.',
  'Identify different types of technical documentation.',
  'Recognize the roles and responsibilities of technical writers and technical illustrators.',
  'Understand the documentation lifecycle.',
  'Recognize the industries where technical documentation is widely used.',
  'Appreciate the importance of standards, quality and customer requirements.'
)

for ($index = 0; $index -lt $objectives.Count; $index++) {
  $objectiveKey = "MOD-01-OBJ-$($index + 1)"
  $existingObjective = Invoke-Directus -Method GET -Path "/items/learning_objectives`?filter[module][_eq]=$($module.id)&filter[sort_order][_eq]=$($index + 1)&limit=1"
  if (-not ($existingObjective.data | Select-Object -First 1)) {
    Invoke-Directus -Method POST -Path '/items/learning_objectives' -Body @{
      module = $module.id
      objective = $objectives[$index]
      sort_order = $index + 1
    } | Out-Null
    Write-Host "Created objective: $objectiveKey"
  }
}

$stages = @(
  @{ code = 'MOD-01-STG-01'; number = 1; title = "The bike won't start"; eyebrow = 'A familiar information problem'; intro = 'You need to reach college, but your bike will not start. Diagnose what information you need before guessing.'; type = 'story'; minutes = 4 },
  @{ code = 'MOD-01-STG-02'; number = 2; title = 'One product, different information'; eyebrow = 'People need different publications'; intro = 'Match the rider, technician, parts team and manufacturer with the information each one needs.'; type = 'matching'; minutes = 4 },
  @{ code = 'MOD-01-STG-03'; number = 3; title = 'From bike to engineering products'; eyebrow = 'Beyond the CAD model'; intro = 'Transfer the same information problem to centrifugal pump X2-PMP-1000 and inspect its engineering evidence.'; type = 'evidence-investigation'; minutes = 6 },
  @{ code = 'MOD-01-STG-04'; number = 4; title = 'Can geometry answer the inspection question?'; eyebrow = 'Serviceability decision'; intro = 'Locate X2-PMP-003 Impeller and determine what controlled information is required to inspect it.'; type = '3d-inspection'; minutes = 6 },
  @{ code = 'MOD-01-STG-05'; number = 5; title = 'Control the information'; eyebrow = 'Documentation lifecycle'; intro = 'Review a changed inspection limit and prevent outdated information from reaching the user.'; type = 'sequence'; minutes = 5 },
  @{ code = 'MOD-01-STG-06'; number = 6; title = 'Discover the profession'; eyebrow = 'Industry and career discovery'; intro = 'Explore where technical publications are used and how writers and illustrators contribute.'; type = 'career-discovery'; minutes = 5 },
  @{ code = 'MOD-01-STG-07'; number = 7; title = 'Complete the product handover'; eyebrow = 'Final release challenge'; intro = 'Assemble the controlled information package and decide whether the pump is ready for its users.'; type = 'final-challenge'; minutes = 5 }
)

$stageItems = @{}
foreach ($stage in $stages) {
  $stageItem = Ensure-Item -Collection 'module_stages' -KeyField 'code' -KeyValue $stage.code -Body @{
    module = $module.id
    stage_number = $stage.number
    code = $stage.code
    title = $stage.title
    eyebrow = $stage.eyebrow
    introduction = $stage.intro
    experience_type = $stage.type
    estimated_minutes = $stage.minutes
    completion_rule = @{ type = 'stage-event'; event = "module_01_stage_$('{0:D2}' -f $stage.number)_completed" }
    sort_order = $stage.number
    status = 'draft'
  }
  $stageItems[$stage.code] = $stageItem
}

$inspectionStage = $stageItems['MOD-01-STG-04']
$requirements = @(
  @{ code = 'MOD-01-REQ-SAFETY'; title = 'Safety condition'; details = 'Pump isolated, depressurized and prevented from rotating.' },
  @{ code = 'MOD-01-REQ-LOCATION'; title = 'Inspection location'; details = 'Impeller vanes, bore, keyway and wear surfaces.' },
  @{ code = 'MOD-01-REQ-TOOL'; title = 'Approved tool'; details = 'Calibrated dial indicator and dimensional inspection tools.' },
  @{ code = 'MOD-01-REQ-LIMIT'; title = 'Permitted limit'; details = 'Wear limit 0.50 mm and runout limit 0.10 mm.' },
  @{ code = 'MOD-01-REQ-DISPOSITION'; title = 'Disposition rule'; details = 'Accept, repair or replace the impeller using controlled criteria.' }
)

for ($index = 0; $index -lt $requirements.Count; $index++) {
  $requirement = $requirements[$index]
  Ensure-Item -Collection 'inspection_requirements' -KeyField 'requirement_code' -KeyValue $requirement.code -Body @{
    stage = $inspectionStage.id
    requirement_code = $requirement.code
    title = $requirement.title
    details = $requirement.details
    sort_order = $index + 1
  } | Out-Null
}

Write-Host 'Module 1 Directus schema and foundation content are ready.'
