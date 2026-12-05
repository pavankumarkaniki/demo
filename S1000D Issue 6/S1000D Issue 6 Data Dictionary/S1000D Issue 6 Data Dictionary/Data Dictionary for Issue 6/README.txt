=====================================================
==  README.TXT for S1000D Spec Viewer - Issue 6-01 ==
=====================================================


*************************************************************************************************
*                                                                                               *
*                   S1000D Data Dictionary - Issue 6A                                         *
*                                                                                               *
*                     S1000D Issue 6A                                                       *
*                     2025-11-14                                                                *
*                                                                                               *
*************************************************************************************************


SUMMARY
--------
LICENCE
OVERVIEW
HOW TO USE
    
    
LICENSE:
--------

Copyright (C) 2014, 2017, 2018, 2019, 2023, 2024, 2025 by AeroSpace, Security and Defence Industries Associations of Europe - ASD

Limitations of Liability:

1.  This material is provided "As Is" and neither ASD nor any person who has contributed to the creation, 
    revision or maintenance of the material makes any representations or warranties, express or implied, 
    including but not limited to, warranties of merchantability or fitness for any particular purpose.

2.  Neither ASD nor any person who has contributed to the creation, revision or maintenance of this material 
    shall be liable for any direct, indirect, special or consequential damages or any other liability from any use of this material.

3.  Revisions to this document may occur after its issuance.  The user is responsible for determining if 
    revisions to the material contained in this document have occurred and are applicable.


OVERVIEW
--------
This patch removes the termType attribute value of tt05.
The S1000D Data Dictionary provides a listing of all elements and attributes in the S1000D schemas.
Three categories are available. Elements, Attributes, and XML Schemas.
Select the Elements column to get a listing of all elements.
Select the Attributes column to get a list of all attributes.
After selecting the Elements or Attributes column the list is broken by the first letter of the element or attribute name. 
Click the letter that corresponds to the first letter of the element or attribute. 
For example, to locate the copyright element, click on the letter C.
Clicking on copyright will provide additional information about the element including a Graphic view of the element structure,
the definition of the element, the element’s location in the specification, the element’s attributes, etc.

To get a listing of all of the available schema types click XML Schema.
Select a specific schema to see the structure of the schema. Selecting a schema gives the ability to drill down
through a schema and examine the structure of the schema.

NOTE: The structure of the elements shown in the Element Definition is created from the common definition of the element.
Occasionally the structure of an element is redefined in an individual schema. The structure shown in the Graphic view shows
the structure of the element in context and includes any redefinitions. Clicking Master Graphic returns the graphic to the common definition.
Clicking a schema name listed below Master Graphic will show the schema structure as redefined in the schema. See the actual XSD schema for
the final authority and definition of an element. 


HOW TO USE
----------

The data dictionary is available online at https://s1000d.org/. See LOCAL SUPPORT below for information on installing a local copy.


ERRATA
----------

- Some elements may appear twice on the same page.
- The parents of attributes that are defined as an attribute group are not listed.
- An extra comma appears at the end of lists.
- At present, there is a bug in the Firefox rendition which causes a ‘null’ error to appear on the screen. The workaround is to click ‘history back’ and reselect the element to display.

These will be rectified in a future release.


BROWSER SUPPORT
---------------

Approved browsers:
- Firefox
- Microsoft Edge
- Google Chrome
Browsers with issues:
 -n/a
Non-functional browsers:
- Microsoft Internet Explorer

Browser support is under development

LOCAL SUPPORT
---------------
Users who want to use the Data Dictionary locally need to set up a local server. Information about this topic can be found in the "known issues" section at the Online Data Dictionary at s1000d.org.
You can find a a simple guide for getting a local web server set up on GitHub [https://gist.github.com/jgravois/5e73b56fa7756fd00b89] or by asking your preferred Web Search Engine.
On Windows systems you may enable Internet Information Services [https://learn.microsoft.com/en-us/previous-versions/ms181052(v=vs.80)]

Developed by:
-------------
Nicolas Dupuy
S1000D EPWG 

Herve Chapotin
S1000D EPWG 

Uwe Schäfer
S1000D EPWG 

Contact & Support:
------------------
admin@members.s1000d.org