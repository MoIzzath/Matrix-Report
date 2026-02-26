# Tech Category Table Documentation

**Logical Name:** `ax_techcategory`
**Display Name:** Tech Category
**Primary Key:** `ax_techcategoryid`
**Primary Name Field:** `ax_name`
**Description:** Represents technology categories for classification
**Used In:** List pages, detail pages, home dashboard

## Fields
- `ax_techcategoryid` (Unique Identifier - GUID)
- `ax_name` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)
- `ax_categorytype` (Choice/Option Set)
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)
- `modifiedon` (Date/Time - System)
- `createdon` (Date/Time - System)


### Tech Category Relationships
- **Many-to-Many:**
  - IT Components (via `ax_itcomponent_ax_techcategory`)