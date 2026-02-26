# Provider Table Documentation

**Logical Name:** `ax_provider`
**Display Name:** Provider
**Primary Key:** `ax_providerid`
**Primary Name Field:** `ax_providername`
**Description:** Represents external providers/vendors
**Used In:** List pages, detail pages

## Fields
- `ax_providerid` (Unique Identifier - GUID)
- `ax_providername` (Single line of text - Primary Name)
- `ax_description` (Multiple lines of text)
- `ax_legalname` (Single line of text)
- `ax_tradingname` (Single line of text)
- `ax_registrationnumber` (Single line of text)
- `ax_providertype` (Choice/Option Set)
- `ax_providerstatus` (Choice/Option Set)
- `ax_primaryemail` (Email)
- `ax_primaryphone` (Single line of text)
- `ax_addressline1` (Single line of text)
- `ax_addressline2` (Single line of text)
- `ax_city` (Single line of text)
- `ax_stateregion` (Single line of text)
- `ax_postcode` (Single line of text)
- `ax_country` (Choice/Option Set)
- `ax_criticality` (Choice/Option Set)
- `ax_criticalitydescription` (Multiple lines of text)
- `ax_qualityrating` (Choice/Option Set)
- `ax_qualitydescription` (Multiple lines of text)
- `ax_riskrating` (Choice/Option Set)
- `ax_operationalresilience` (Choice/Option Set)
- `ax_dataprotectioncompliance` (Choice/Option Set)
- `ax_duediligencecompleted` (Two Options - Yes/No)
- `ax_duediligencedate` (Date)
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)


### Provider Relationships
- **One-to-Many:**
  - IT Components (via `ax_provider` lookup on ax_itcomponent)
  - Contracts (via `ax_provider` lookup on ax_contract)