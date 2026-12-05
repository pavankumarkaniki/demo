<?xml version="1.0" encoding="utf-8"?>
<!--
Copyright:
	Copyright © 2023 by each of the following organizations:
	1.  Aerospace, Security and Defence Industries Association of Europe - ASD.
	2.  Ministries of Defence of the member countries of ASD.

	Limitations of Liability:

	1.  This material is provided "As Is" and neither ASD nor any person who has contributed to the creation, revision or maintenance of the material makes any representations or warranties, express or implied, including but not limited to, warranties of merchantability or fitness for any particular purpose.
	2.  Neither ASD nor any person who has contributed to the creation, revision or maintenance of this material shall be liable for any direct, indirect, special or consequential damages or any other liability arising from any use of this material.
	3.  Revisions to this document may occur after its issuance.  The user is responsible for determining if revisions to the material contained in this document have occurred and are applicable. 
-->

<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:xs="http://www.w3.org/2001/XMLSchema">
	<xsl:output method="html"/>
	
	<xsl:template match="toc">
		<html>
			<link rel="STYLESHEET" type="text/css" href="../css/styles.css"/>
			<script language="javascript" src="../js/functions.js"/>
			
			<body>
				<div class="popup tochead">
					<span>S1000D </span><span id="popupTitle"></span>
				</div>
				<div class="popup issue">
					<span>Issue </span> 
					<span id="issue"></span>
					<span id="dash"></span>
					<span id="inwork"></span>
				</div>
				<p>
					<table border="0" width="100%">
						<!--<tr>
							<td colspan="3">
								<!-\-<xsl:text>Choose a category:</xsl:text>-\->
								<xsl:text>&#xa0;</xsl:text>
							</td>
						</tr>-->
						<tr align="center">
							<td>
								<a href="javascript:launchDD('elem');">
									<b><xsl:text>Elements</xsl:text></b>
								</a>
							</td>
							<td>
								<a href="javascript:reLaunchDD('att');" title="reload Attributes List" class="activeTOC">
									<b><xsl:text>Attributes</xsl:text></b>
								</a>
							</td>
							<td>
								<a href="javascript:launchDD('schema');">
									<b><xsl:text>XML Schema</xsl:text></b>
								</a>
							</td>
						</tr>
					</table>
				</p>
				<xsl:for-each select="attributes">
				      <xsl:sort select="@startBy" order="ascending"/>
				      <xsl:apply-templates select="."/>
				</xsl:for-each>
			</body>
			<script>
				console.log("starting tocXMLatt");
				getSpecIssue();
			</script>
		</html>
	</xsl:template>
	
	<xsl:template match="attributes">
		<xsl:variable name="blockId">
			<xsl:text>blk_</xsl:text>
			<xsl:value-of select="@startBy"/>
		</xsl:variable>
		
		<p style="font-weight:bold;margin-left:10px;">
			<img src="../img/bluearrow_left.png" border="0">
				<xsl:attribute name="id">
					<xsl:text>img_blk_</xsl:text>
					<xsl:value-of select="@startBy"/>
				</xsl:attribute> 
			</img>
			<xsl:text>&#160;</xsl:text>
			<a href="javascript:showHideBlock2('{$blockId}');" onMouseOver="javascript:moveTo('{$blockId}');">
				<xsl:value-of select="@startBy"/>
			</a>
			
			<div id="{$blockId}" style="display:none;margin-left:30px;">
				<xsl:for-each select="attribute">
					<xsl:sort select="." order="ascending"/>
					<xsl:apply-templates select="."/>
				</xsl:for-each>
			</div>
		</p>
	</xsl:template>
	
	<xsl:template match="attribute">
		<xsl:variable name="anchor" select="."/>
		<div>
			<a href="../attributes/{$anchor}.xml" target="content">
				<xsl:value-of select="."/>
			</a>
		</div>
	</xsl:template>
	
	<xsl:template match="description">
		<xsl:apply-templates/>
	</xsl:template>
	
	<xsl:template match="definition">
		<xsl:apply-templates/>
	</xsl:template>

	<xsl:template match="br">
		<br/>
	</xsl:template>
	
	<xsl:template match="dot">
		<xsl:text>&#x2022;</xsl:text>
	</xsl:template>
</xsl:stylesheet>
