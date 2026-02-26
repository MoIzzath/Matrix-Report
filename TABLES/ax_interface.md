# Interface Table Documentation

**Logical Name:** `ax_interface`
**Display Name:** Interface
**Primary Key:** `ax_interfaceid`
**Primary Name Field:** `ax_interfacename`
**Description:** Represents interfaces between applications
**Used In:** List pages, detail pages, home dashboard

## Fields
- `ax_interfaceid` (Unique Identifier - GUID)
- `ax_interfacename` (Single line of text - Primary Name)
- `ax_alias` (Single line of text)
- `ax_description` (Multiple lines of text)
- `ax_subtype` (Choice/Option Set)
- `ax_interfacetype` (Choice/Option Set)
- `ax_dataflowdirection` (Choice/Option Set)
- `ax_frequency` (Choice/Option Set)
- `ax_plandate` (Date)
- `ax_phaseindate` (Date)
- `ax_activedate` (Date)
- `ax_phaseoutdate` (Date)
- `ax_endoflifedate` (Date)
- `createdon` (Date/Time - System)
- `modifiedon` (Date/Time - System)


### Interface Relationships
- **Many-to-Many:**
  - Applications - Provider (via `ax_interface_ax_applicationprovider`)
  - Applications - Consumer (via `ax_interface_ax_applicationconsumer`)
  - Data Objects (via `ax_dataobject_ax_interface`)
  - IT Components (via `ax_itcomponent_ax_interface`)