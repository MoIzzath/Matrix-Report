# Tables and Logical Names Documentation

**Project:** AlignX EAM Portal  
**Date Created:** January 2026  
**Last Updated:** January 27, 2026  
**Purpose:** Comprehensive reference documentation for all Dataverse tables and their logical names used in the Power Pages portal

---

## Table of Contents

1. [Main Entity Tables](#main-entity-tables)
2. [Many-to-Many Relationship Tables (Intersect)](#many-to-many-relationship-tables-intersect)
3. [Standard Dataverse Tables](#standard-dataverse-tables)
4. [Legacy Tables (Deprecated)](#legacy-tables-deprecated)
5. [Quick Reference Table](#quick-reference-table)
6. [Field Reference by Table](#field-reference-by-table)

---

## Main Entity Tables

### 1. Application
- **Logical Name:** `ax_application`
- **Display Name:** Application
- **Primary Key:** `ax_applicationid`
- **Primary Name Field:** `ax_name`
- **Description:** Represents applications in the enterprise architecture
- **Used In:** List pages, detail pages, home dashboard

### 2. Business Capability
- **Logical Name:** `ax_businesscapability`
- **Display Name:** Business Capability
- **Primary Key:** `ax_businesscapabilityid`
- **Primary Name Field:** `ax_businesscapability1`
- **Description:** Represents business capabilities that applications support
- **Used In:** List pages, detail pages, home dashboard

### 3. Business Context
- **Logical Name:** `ax_businesscontext`
- **Display Name:** Business Context
- **Primary Key:** `ax_businesscontextid`
- **Primary Name Field:** `ax_businesscontextname`
- **Description:** Represents business contexts or scenarios
- **Used In:** List pages, detail pages, home dashboard

### 4. Data Object
- **Logical Name:** `ax_dataobject`
- **Display Name:** Data Object
- **Primary Key:** `ax_dataobjectid`
- **Primary Name Field:** `ax_dataobjectname`
- **Description:** Represents data objects that flow through interfaces
- **Used In:** List pages, detail pages, home dashboard

### 5. Interface
- **Logical Name:** `ax_interface`
- **Display Name:** Interface
- **Primary Key:** `ax_interfaceid`
- **Primary Name Field:** `ax_interfacename`
- **Description:** Represents interfaces between applications
- **Used In:** List pages, detail pages, home dashboard

### 6. IT Component
- **Logical Name:** `ax_itcomponent`
- **Display Name:** IT Component
- **Primary Key:** `ax_itcomponentid`
- **Primary Name Field:** `ax_itcomponentname`
- **Description:** Represents IT infrastructure components (hardware, software, platforms)
- **Used In:** List pages, detail pages, home dashboard

### 7. Organisation
- **Logical Name:** `ax_organisation`
- **Display Name:** Organisation
- **Primary Key:** `ax_organisationid`
- **Primary Name Field:** `ax_organisationname`
- **Description:** Represents organizational units, teams, or departments
- **Used In:** List pages, detail pages, home dashboard

### 8. Provider
- **Logical Name:** `ax_provider`
- **Display Name:** Provider
- **Primary Key:** `ax_providerid`
- **Primary Name Field:** `ax_providername`
- **Description:** Represents external providers/vendors
- **Used In:** List pages, detail pages

### 9. Tech Capability
- **Logical Name:** `ax_techcapability`
- **Display Name:** Tech Capability
- **Primary Key:** `ax_techcapabilityid`
- **Primary Name Field:** `ax_techcapability1`
- **Description:** Represents technical capabilities
- **Used In:** List pages, detail pages, home dashboard

### 10. Tech Category
- **Logical Name:** `ax_techcategory`
- **Display Name:** Tech Category
- **Primary Key:** `ax_techcategoryid`
- **Primary Name Field:** `ax_name`
- **Description:** Represents technology categories for classification
- **Used In:** List pages, detail pages, home dashboard

### 11. Contract
- **Logical Name:** `ax_contract`
- **Schema Name:** `ax_Contract`
- **Display Name:** Contract
- **Plural Name:** Contracts
- **Primary Key:** `ax_contractid`
- **Primary Name Field:** `ax_contractname` (Contract Name)
- **Description:** This table contains records of contract details. Contracts are associated with providers.
- **Type:** Standard
- **Used In:** Provider detail pages

---

## Many-to-Many Relationship Tables (Intersect)

These tables manage many-to-many relationships between entities. They are automatically created by Dataverse when you configure many-to-many relationships.

**Naming:** For each many-to-many relationship, Dataverse uses:
- **Relationship name** – Schema name of the relationship (used in APIs/solutions).
- **Relationship table name** – Logical name of the intersect table (used for querying the link table).

### Relationship Name and Table Name Reference

| Display (Current ↔ Related) | Relationship name | Relationship table name |
|-----------------------------|-------------------|-------------------------|
| Business Application ↔ Business Capability | `ax_Application_ax_BusinessCapability_ax_BusinessCapability` | `ax_application_ax_businesscapability` |

### Application Relationships
- **`ax_application_ax_businesscapability`** – Links Applications to Business Capabilities  
  - **Relationship name:** `ax_Application_ax_BusinessCapability_ax_BusinessCapability`  
  - **Relationship table name:** `ax_application_ax_businesscapability`
- **`ax_application_ax_itcomponent`** - Links Applications to IT Components
- **`ax_application_ax_organisation`** - Links Applications to Organisations

### Business Context Relationships
- **`ax_businesscontext_ax_application`** - Links Business Contexts to Applications
- **`ax_businesscontext_ax_organisation`** - Links Business Contexts to Organisations

### Business Capability Relationships
- **`ax_businesscapability_ax_organisation`** - Links Business Capabilities to Organisations
- **`ax_businesscapability_ax_businesscontex`** - Links Business Capabilities to Business Contexts
- **`ax_businesscapability_ax_itcomponent`** - Links Business Capabilities to IT Components

### Data Object Relationships
- **`ax_dataobject_ax_application`** - Links Data Objects to Applications
- **`ax_dataobject_ax_interface`** - Links Data Objects to Interfaces

### Interface Relationships
- **`ax_interface_ax_applicationprovider`** - Links Interfaces to Applications (as providers)
- **`ax_interface_ax_applicationconsumer`** - Links Interfaces to Applications (as consumers)

### IT Component Relationships
- **`ax_itcomponent_ax_organisation`** - Links IT Components to Organisations
- **`ax_itcomponent_ax_interface`** - Links IT Components to Interfaces
- **`ax_itcomponent_ax_techcategory`** - Links IT Components to Tech Categories
- **`ax_itcomponent_ax_techcapability`** - Links IT Components to Tech Capabilities
- **`ax_itcomponent_ax_businesscontext`** - Links IT Components to Business Contexts

---

## Standard Dataverse Tables

### System User
- **Logical Name:** `systemuser`
- **Display Name:** User
- **Primary Key:** `systemuserid`
- **Primary Name Field:** `fullname`
- **Description:** Standard Dataverse table for system users (used for owner/modified by lookups)
- **Common Fields Used:**
  - `fullname` - User's full name
  - `internalemailaddress` - User's email address
  - `jobtitle` - User's job title

---

## Legacy Tables (Deprecated)

These tables appear in old/legacy files and may not be in active use:

### Legacy Application Tables
- **`cr4e0_apmapplication`** - Legacy application table
- **`cr4e0_apmorganisation`** - Legacy organisation table
- **`cr4e0_apmbusinesscapability`** - Legacy business capability table
- **`ash_businesscontext`** - Legacy business context table
- **`cr4e0_apmdataobject`** - Legacy data object table
- **`cr4e0_apminterface`** - Legacy interface table
- **`cr4e0_apmitcomponent`** - Legacy IT component table
- **`ash_apmtechplatform`** - Legacy tech platform table
- **`ash_apmdecision`** - Legacy decision table
- **`cr4e0_apminitiative`** - Legacy initiative table
- **`ash_stakeholderxroles`** - Legacy stakeholder roles table
- **`ash_apmstakeholder`** - Legacy stakeholder table
- **`ash_stakeholderroles`** - Legacy stakeholder roles reference table


---

## Quick Reference Table

| Display Name | Logical Name | Primary Key | Primary Name Field |
|-------------|--------------|-------------|-------------------|
| Application | `ax_application` | `ax_applicationid` | `ax_name` |
| Business Capability | `ax_businesscapability` | `ax_businesscapabilityid` | `ax_businesscapability1` |
| Business Context | `ax_businesscontext` | `ax_businesscontextid` | `ax_businesscontextname` |
| Data Object | `ax_dataobject` | `ax_dataobjectid` | `ax_dataobjectname` |
| Interface | `ax_interface` | `ax_interfaceid` | `ax_interfacename` |
| IT Component | `ax_itcomponent` | `ax_itcomponentid` | `ax_itcomponentname` |
| Organisation | `ax_organisation` | `ax_organisationid` | `ax_organisationname` |
| Provider | `ax_provider` | `ax_providerid` | `ax_providername` |
| Tech Capability | `ax_techcapability` | `ax_techcapabilityid` | `ax_techcapability1` |
| Tech Category | `ax_techcategory` | `ax_techcategoryid` | `ax_name` |
| Contract | `ax_contract` | `ax_contractid` | `ax_contractname` |
| User | `systemuser` | `systemuserid` | `fullname` |

---

## Field Reference by Table

### ax_application

**Primary Fields:**
- `ax_applicationid` (Unique Identifier - GUID)
- `ax_name` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Lifecycle Fields:**
- `ax_lifecyclestatus` (Choice/Option Set)
- `ax_plan` (Date)
- `ax_phasein` (Date)
- `ax_active` (Date)
- `ax_phaseout` (Date)
- `ax_endoflife` (Date)

**Classification Fields:**
- `ax_subtype` (Choice/Option Set)
- `ax_release` (Single line of text)
- `ax_hostingtype` (Choice/Option Set)
- `ax_hostingtypedescription` (Multiple lines of text)

**Fit Assessment Fields:**
- `ax_functionalfit` (Choice/Option Set)
- `ax_functionalfitdescription` (Multiple lines of text)
- `ax_technicalfit` (Choice/Option Set)
- `ax_technicalfitdescription` (Multiple lines of text)

**SSO Fields:**
- `ax_ssoavailability` (Choice/Option Set)
- `ax_ssoimplementationstatus` (Choice/Option Set)
- `ax_ssoprovider` (Single line of text)

**Business Fields:**
- `ax_businesscriticality` (Choice/Option Set)
- `ax_businesscriticalitydescription` (Multiple lines of text)

**6R Strategy Fields:**
- `ax_rpriority` (Choice/Option Set)
- `ax_rriskcomplexity` (Choice/Option Set)
- `ax_rstrategy` (Choice/Option Set)
- `ax_rstrategydescription` (Multiple lines of text)

**TIME Classification Fields:**
- `ax_time` (Choice/Option Set)
- `ax_timedescription` (Multiple lines of text)

**System Fields:**
- `ax_externalid` (Single line of text)
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)
- `ownerid` (Lookup to systemuser)

---

### ax_businesscapability

**Primary Fields:**
- `ax_businesscapabilityid` (Unique Identifier - GUID)
- `ax_businesscapability1` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_subtype` (Choice/Option Set)
- `ax_delivery` (Choice/Option Set)

**Strategy Fields:**
- `ax_strategicimportance` (Choice/Option Set)
- `ax_currentmaturity` (Choice/Option Set)
- `ax_targetmaturity` (Choice/Option Set)
- `ax_maturitydescription` (Multiple lines of text)

**Lifecycle Fields:**
- `ax_lifecyclestatus` (Choice/Option Set)
- `ax_plan` (Date)
- `ax_phasein` (Date)
- `ax_active` (Date)
- `ax_phaseout` (Date)
- `ax_endoflife` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_businesscontext

**Primary Fields:**
- `ax_businesscontextid` (Unique Identifier - GUID)
- `ax_businesscontextname` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_subtype` (Choice/Option Set)

**Lifecycle Fields:**
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_dataobject

**Primary Fields:**
- `ax_dataobjectid` (Unique Identifier - GUID)
- `ax_dataobjectname` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_dataclassification` (Choice/Option Set)
- `ax_dataclassificationdescription` (Multiple lines of text)

**Lifecycle Fields:**
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_interface

**Primary Fields:**
- `ax_interfaceid` (Unique Identifier - GUID)
- `ax_interfacename` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_subtype` (Choice/Option Set)
- `ax_interfacetype` (Choice/Option Set)
- `ax_dataflowdirection` (Choice/Option Set)
- `ax_frequency` (Choice/Option Set)

**Lifecycle Fields:**
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)

**System Fields:**
- `createdon` (Date/Time - System)
- `modifiedon` (Date/Time - System)

---

### ax_itcomponent

**Primary Fields:**
- `ax_itcomponentid` (Unique Identifier - GUID)
- `ax_itcomponentname` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_subtype` (Choice/Option Set)

**Provider/Contract Fields:**
- `ax_provider` (Lookup to ax_provider)
- `ax_contract` (Lookup to ax_contract)

**Hosting Fields:**
- `ax_hostingtype` (Choice/Option Set)
- `ax_hostingdescription` (Multiple lines of text)

**SSO Fields:**
- `ax_ssostatus` (Choice/Option Set)
- `ax_ssoprovider` (Single line of text)

**Fit Assessment Fields:**
- `ax_technicalfit` (Choice/Option Set)
- `ax_technicalfitdescription` (Multiple lines of text)

**TIME Classification Fields:**
- `ax_timeclassification` (Choice/Option Set)
- `ax_timeclassificationdescription` (Multiple lines of text)

**Lifecycle Fields:**
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_organisation

**Primary Fields:**
- `ax_organisationid` (Unique Identifier - GUID)
- `ax_organisationname` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_subtype` (Choice/Option Set)
- `ax_party` (Choice/Option Set)

**Address Fields:**
- `ax_addressline1` (Single line of text)
- `ax_addressline2` (Single line of text)
- `ax_building` (Single line of text)
- `ax_city` (Single line of text)
- `ax_stateregion` (Single line of text)
- `ax_postcode` (Single line of text)
- `ax_country` (Choice/Option Set)

**Lifecycle Fields:**
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_provider

**Primary Fields:**
- `ax_providerid` (Unique Identifier - GUID)
- `ax_providername` (Single line of text - Primary Name)
- `ax_description` (Multiple lines of text)

**Legal/Registration Fields:**
- `ax_legalname` (Single line of text)
- `ax_tradingname` (Single line of text)
- `ax_registrationnumber` (Single line of text)

**Classification Fields:**
- `ax_providertype` (Choice/Option Set)
- `ax_providerstatus` (Choice/Option Set)

**Contact Fields:**
- `ax_primaryemail` (Email)
- `ax_primaryphone` (Single line of text)

**Address Fields:**
- `ax_addressline1` (Single line of text)
- `ax_addressline2` (Single line of text)
- `ax_city` (Single line of text)
- `ax_stateregion` (Single line of text)
- `ax_postcode` (Single line of text)
- `ax_country` (Choice/Option Set)

**Assessment Fields:**
- `ax_criticality` (Choice/Option Set)
- `ax_criticalitydescription` (Multiple lines of text)
- `ax_qualityrating` (Choice/Option Set)
- `ax_qualitydescription` (Multiple lines of text)
- `ax_riskrating` (Choice/Option Set)
- `ax_operationalresilience` (Choice/Option Set)
- `ax_dataprotectioncompliance` (Choice/Option Set)

**Due Diligence Fields:**
- `ax_duediligencecompleted` (Two Options - Yes/No)
- `ax_duediligencedate` (Date)

**Lifecycle Fields:**
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_techcapability

**Primary Fields:**
- `ax_techcapabilityid` (Unique Identifier - GUID)
- `ax_techcapability1` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_subtype` (Choice/Option Set)
- `ax_status` (Choice/Option Set)

**Strategy Fields:**
- `ax_strategicimportance` (Choice/Option Set)
- `ax_currentmaturity` (Choice/Option Set)
- `ax_targetmaturity` (Choice/Option Set)
- `ax_maturitydescription` (Multiple lines of text)

**Reference Fields:**
- `ax_referencecatalog` (Single line of text)

**Lifecycle Fields:**
- `ax_plan` (Date)
- `ax_phasein` (Date)
- `ax_active` (Date)
- `ax_phaseout` (Date)
- `ax_endoflife` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_techcategory

**Primary Fields:**
- `ax_techcategoryid` (Unique Identifier - GUID)
- `ax_name` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Classification Fields:**
- `ax_categorytype` (Choice/Option Set)

**Lifecycle Fields:**
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)

**System Fields:**
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)

---

### ax_contract

**Primary Fields:**
- `ax_contractid` (Unique Identifier - GUID, Required)
- `ax_contractname` (Single line of text - Primary Name, Required)

**Identity & Description:**
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)

**Financial Fields:**
- `ax_annualcontractvalue` (Currency)
- `ax_annualcontractvalue_base` (Currency - base currency)
- `ax_establishmentcost` (Currency)
- `ax_establishmentcost_base` (Currency - base currency)
- `ax_totalcontractvalue` (Currency)
- `ax_totalcontractvalue_base` (Currency - base currency)

**Dates & Term:**
- `ax_startdate` (Date only)
- `ax_enddate` (Date only)
- `ax_contracttermyears` (Whole number)

**Status & Options:**
- `ax_contractstatus` (Choice)
- `ax_autorenewal` (Yes/No)
- `ax_cancellationnoticeperioddays` (Whole number - Cancellation Notice Period in days)

**Classification:**
- `ax_productcategory` (Choice)

**Relationships:**
- `ax_provider` (Lookup to ax_provider)
- `ax_parentcontract` (Lookup to ax_contract - self-referential for parent/child contracts)

---

## Relationship Summary

### Application Relationships
- **Many-to-Many:**
  - Business Capabilities (via `ax_application_ax_businesscapability`)
  - Business Contexts (via `ax_businesscontext_ax_application`)
  - IT Components (via `ax_application_ax_itcomponent`)
  - Organisations (via `ax_application_ax_organisation`)
  - Interfaces - Provider (via `ax_interface_ax_applicationprovider`)
  - Interfaces - Consumer (via `ax_interface_ax_applicationconsumer`)
  - Data Objects (via `ax_dataobject_ax_application`)

### Business Capability Relationships
- **Many-to-Many:**
  - Applications (via `ax_application_ax_businesscapability`)
  - Business Contexts (via `ax_businesscapability_ax_businesscontex`)
  - IT Components (via `ax_businesscapability_ax_itcomponent`)
  - Organisations (via `ax_businesscapability_ax_organisation`)

### Business Context Relationships
- **Many-to-Many:**
  - Applications (via `ax_businesscontext_ax_application`)
  - Business Capabilities (via `ax_businesscapability_ax_businesscontex`)
  - IT Components (via `ax_itcomponent_ax_businesscontext`)
  - Organisations (via `ax_businesscontext_ax_organisation`)

### Data Object Relationships
- **Many-to-Many:**
  - Applications (via `ax_dataobject_ax_application`)
  - Interfaces (via `ax_dataobject_ax_interface`)

### Interface Relationships
- **Many-to-Many:**
  - Applications - Provider (via `ax_interface_ax_applicationprovider`)
  - Applications - Consumer (via `ax_interface_ax_applicationconsumer`)
  - Data Objects (via `ax_dataobject_ax_interface`)
  - IT Components (via `ax_itcomponent_ax_interface`)

### IT Component Relationships
- **Many-to-Many:**
  - Applications (via `ax_application_ax_itcomponent`)
  - Business Capabilities (via `ax_businesscapability_ax_itcomponent`)
  - Business Contexts (via `ax_itcomponent_ax_businesscontext`)
  - Interfaces (via `ax_itcomponent_ax_interface`)
  - Organisations (via `ax_itcomponent_ax_organisation`)
  - Tech Categories (via `ax_itcomponent_ax_techcategory`)
  - Tech Capabilities (via `ax_itcomponent_ax_techcapability`)
- **Many-to-One:**
  - Provider (via `ax_provider` lookup)

### Organisation Relationships
- **Many-to-Many:**
  - Applications (via `ax_application_ax_organisation`)
  - Business Capabilities (via `ax_businesscapability_ax_organisation`)
  - Business Contexts (via `ax_businesscontext_ax_organisation`)
  - IT Components (via `ax_itcomponent_ax_organisation`)

### Provider Relationships
- **One-to-Many:**
  - IT Components (via `ax_provider` lookup on ax_itcomponent)
  - Contracts (via `ax_provider` lookup on ax_contract)

### Tech Capability Relationships
- **Many-to-Many:**
  - IT Components (via `ax_itcomponent_ax_techcapability`)

### Tech Category Relationships
- **Many-to-Many:**
  - IT Components (via `ax_itcomponent_ax_techcategory`)

---

## Naming Convention

All custom tables use the prefix **`ax_`** followed by the entity name in lowercase.

**Pattern:** `ax_<entityname>`

Examples:
- `ax_application`
- `ax_businesscapability`
- `ax_itcomponent`

**Primary Key Pattern:** `ax_<entityname>id`

Examples:
- `ax_applicationid`
- `ax_businesscapabilityid`
- `ax_itcomponentid`

**Field Naming Pattern:** `ax_<fieldname>`

Examples:
- `ax_name`
- `ax_description`
- `ax_lifecyclestatus`

**Intersect Table Pattern:** `ax_<entity1>_ax_<entity2>`

Examples:
- `ax_application_ax_businesscapability`
- `ax_businesscontext_ax_application`
- `ax_itcomponent_ax_techcategory`

---

## Notes

1. **System Fields:** All tables include standard Dataverse system fields:
   - `createdon` - Record creation date/time
   - `modifiedon` - Last modification date/time
   - `ownerid` - Record owner (lookup to systemuser)
   - `createdby` - User who created the record (via link-entity)
   - `modifiedby` - User who last modified the record (via link-entity)

2. **Lifecycle Fields:** Most entities include lifecycle date fields:
   - Plan Date
   - Phase In Date
   - Active Date
   - Phase Out Date
   - End of Life Date

3. **Common Fields:** Most entities share common fields:
   - Primary Name field (varies by entity)
   - Alias
   - Description
   - Subtype (Choice field)
   - Lifecycle Status (Choice field)

4. **Intersect Tables:** Many-to-many relationships use intersect tables following the pattern:
   - `ax_<entity1>_ax_<entity2>` where entity1 and entity2 are the related entities
   - These tables are automatically created by Dataverse and should not be manually created

5. **Lookup Fields:** Some entities have lookup fields for one-to-many relationships:
   - `ax_provider` on `ax_itcomponent` and `ax_contract`
   - These create foreign key relationships

---

## Power Pages Integration

All tables are accessed in Power Pages using:
- **FetchXML** queries in Liquid templates
- **Entity logical names** (e.g., `ax_application`)
- **Field logical names** (e.g., `ax_name`, `ax_description`)

### Example FetchXML:
```xml
{% fetchxml applications %}
<fetch>
  <entity name="ax_application">
    <attribute name="ax_applicationid" />
    <attribute name="ax_name" />
    <attribute name="ax_description" />
    <order attribute="createdon" descending="true" />
  </entity>
</fetch>
{% endfetchxml %}
```

### Example with Link-Entity (for relationships):
```xml
{% fetchxml capabilities %}
<fetch>
  <entity name="ax_businesscapability">
    <attribute name="ax_businesscapabilityid" />
    <attribute name="ax_businesscapability1" />
    <link-entity name="ax_application_ax_businesscapability" 
                 from="ax_businesscapabilityid" 
                 to="ax_businesscapabilityid" 
                 intersect="true">
      <link-entity name="ax_application" 
                   from="ax_applicationid" 
                   to="ax_applicationid" 
                   alias="app">
        <filter>
          <condition attribute="ax_applicationid" operator="eq" value="{{ appId }}" />
        </filter>
      </link-entity>
    </link-entity>
  </entity>
</fetch>
{% endfetchxml %}
```

---

## Usage in Portal Pages

### List Pages
The following list pages use these tables:
- `applications.html` → `ax_application`
- `businessCapability.html` → `ax_businesscapability`
- `businessContext.html` → `ax_businesscontext`
- `dataObject.html` → `ax_dataobject`
- `Interface.html` → `ax_interface`
- `ITcomponents.html` → `ax_itcomponent`
- `organisation.html` → `ax_organisation`
- `provider.html` → `ax_provider`
- `techCapability.html` → `ax_techcapability`
- `techCategory.html` → `ax_techcategory`

### Detail Pages
Detail pages use the main entity table plus related entities via intersect tables:
- `application-detail.html` → `ax_application` + related entities
- `businessCapability-detail.html` → `ax_businesscapability` + related entities
- `businessContext-detail.html` → `ax_businesscontext` + related entities
- `dataObject-detail.html` → `ax_dataobject` + related entities
- `Interface-detail.html` → `ax_interface` + related entities
- `ITcomponents-detail.html` → `ax_itcomponent` + related entities
- `organisation-detail.html` → `ax_organisation` + related entities
- `provider-details.html` → `ax_provider` + related entities
- `techCapability-detail.html` → `ax_techcapability` + related entities
- `techCategory-detail.html` → `ax_techcategory` + related entities

### Home Dashboard
`home.html` uses count queries for all main entity tables to display statistics.

---

**Document Version:** 2.0  
**Last Updated:** January 27, 2026  
**Maintained By:** AlignX Development Team
