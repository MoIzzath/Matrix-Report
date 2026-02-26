import { IInputs, IOutputs } from "./generated/ManifestTypes";
import html2canvas from "html2canvas";

const EMPTY_LABEL = "(Blank)";

/** Color used only for (Blank) in legend and cells */
const BLANK_COLOR = "#e1dfdd";

/** Hierarchy/status scale (worst → best): red, yellow, light green, dark green. Used for status-like row/column labels and View legend. */
const HIERARCHY_COLORS = [
    "#c20000", /* worst: red (Unreasonable, Inappropriate) */
    "#ffff00", /* yellow (Insufficient) */
    "#8bc34a", /* light green (Adequate, Appropriate) */
    "#388e3c", /* best: dark green (Fully Appropriate, Perfect) */
];

/** Status colors good → worse (no grey; grey is reserved for Blank only). These are used for records. */
const STATUS_COLOR_PALETTE_GOOD_TO_WORSE = [
    "#388e3c", /* best: dark green (e.g. Perfect, Fully Appropriate) */
    "#8bc34a", /* light green (e.g. Appropriate, Adequate) */
    "#ffff00", /* yellow (e.g. n/a, marginal) */
    "#ffb900", /* amber (e.g. Insufficient) */
    "#c20000", /* worst: red (e.g. Unreasonable, Inappropriate) */
    "#0078d4", "#8764b8", "#e81123", "#00b7c3", "#ff8c00",
];

/** Palette for X/Y axis labels when NOT status-like: each choice gets a unique, deterministic color. (Blank) uses BLANK_COLOR. */
const AXIS_COLOR_PALETTE = [
    "#107c10", "#92c353", "#ffb900", "#d06060", "#a4262c",
    "#0078d4", "#8764b8", "#e81123", "#00b7c3", "#ff8c00",
    "#5c2d91", "#038387", "#ca5010", "#4f9f4f", "#c19c00", "#e74856",
];

/** Lighten a hex color by mixing with white. Returns lighter version for legend. */
function lightenColor(hex: string, amount = 0.6): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const lightR = Math.round(r + (255 - r) * amount);
    const lightG = Math.round(g + (255 - g) * amount);
    const lightB = Math.round(b + (255 - b) * amount);
    return `#${lightR.toString(16).padStart(2, "0")}${lightG.toString(16).padStart(2, "0")}${lightB.toString(16).padStart(2, "0")}`;
}

/** Returns dark or light text color for readability on the given background hex. */
function textColorForBackground(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
    return luminance > 0.5 ? "#323130" : "#fff";
}

function hashStringToInt(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
        hash = (hash * 31 + input.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
}

/** Legend order: good (index 0) to worse (higher index). (Blank) is always last and gets BLANK_COLOR. */
const GOOD_TO_WORSE_ORDER = [
    "perfect", "fully appropriate", "appropriate", "adequate", "n/a",
    "insufficient", "unreasonable", "inappropriate",
];

/** Default alias map: row/column label (lowercase) -> status config index for coloring */
const DEFAULT_LABEL_ALIASES: Record<string, number> = {
    "n/a": 0,
    "(blank)": 0,
    "inappropriate": 1,
    "unreasonable": 2,
    "insufficient": 2,
    "adequate": 3,
    "appropriate": 3,
    "fully appropriate": 4,
    "perfect": 4,
};

interface MatrixState {
    selectedXColumn: string;
    selectedYColumn: string;
}

interface MatrixViewDefinition {
    key: string;
    title: string;
    description: string;
    entityName: string;
    primaryId: string;
    columns: ColumnOption[];
    displayCandidates: string[];
    yAxisCandidates: string[];
    xAxisCandidates: string[];
    viewCandidates: string[];
}

interface RelationshipOption {
    key: string;
    label: string;
    intersect: string;
    appId: string;
    relatedEntity: string;
    relatedId: string;
    relatedName: string;
}

type MatrixRecord = ComponentFramework.PropertyHelper.DataSetApi.EntityRecord | Record<string, unknown>;
type RecordMap = Record<string, MatrixRecord>;
interface ColumnOption {
    name: string;
    displayName?: string;
    dataType?: string | number;
}

interface SavedReport {
    id?: string;
    name: string;
    typeLabel: string;
    typeKey: string;
    description?: string;
}

interface ReportConfiguration {
    xAxis: string;
    yAxis: string;
    selectedView: string;
    filters: {
        field: string;
        operator: string;
        value: unknown;
    }[];
}

/** Data type values for choice/option set columns (Dataverse). */
const CHOICE_DATA_TYPES = new Set<string | number>([
    "OptionSet",
    "TwoOptions",
    "Boolean",
    5,   // OptionSet (AttributeTypeCode)
    0,   // Boolean
]);

function isChoiceColumn(col: ColumnOption): boolean {
    const dt = col.dataType;
    if (dt === undefined || dt === null) return false;
    return CHOICE_DATA_TYPES.has(dt) || (typeof dt === "string" && CHOICE_DATA_TYPES.has(dt));
}

/** Inline SVG: gear/cog icon for Configure Matrix */
const ICON_GEAR_SVG =
    "<svg class=\"matrix-config-icon\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41\"/></svg>";

/** Inline SVG: funnel icon for Filter */
const ICON_FILTER_SVG =
    "<svg class=\"matrix-config-icon\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><polygon points=\"22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3\"/></svg>";

/** Inline SVG: vertical ellipsis for More options */
const ICON_ELLIPSIS_SVG =
    "<svg class=\"matrix-config-icon\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"5\" r=\"1.5\"/><circle cx=\"12\" cy=\"12\" r=\"1.5\"/><circle cx=\"12\" cy=\"19\" r=\"1.5\"/></svg>";
const ICON_BACK_SVG =
    "<svg class=\"matrix-config-icon\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 18l-6-6 6-6\"/><path d=\"M21 12H9\"/></svg>";

const ICON_MATRIX_SVG =
    "<svg class=\"matrix-view-icon\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20V6a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\"/><path d=\"M13 4v5h5\"/><path d=\"M8 16h8\"/><path d=\"M8 13h5\"/><path d=\"M8 10h2\"/></svg>";

const ICON_TRASH_SVG =
    "<svg class=\"matrix-trash-icon\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6h18\"/><path d=\"M8 6V4h8v2\"/><path d=\"M19 6l-1 14H6L5 6\"/><path d=\"M10 11v6\"/><path d=\"M14 11v6\"/></svg>";

const MATRIX_REPORT_CATEGORY = "Matrix Report";

const APPLICATION_RELATIONSHIPS: RelationshipOption[] = [
    {
        key: "businesscapability",
        label: "Business Capability",
        intersect: "ax_application_ax_businesscapability",
        appId: "ax_applicationid",
        relatedEntity: "ax_businesscapability",
        relatedId: "ax_businesscapabilityid",
        relatedName: "ax_businesscapability1",
    },
    {
        key: "organisation",
        label: "Organisation",
        intersect: "ax_application_ax_organisation",
        appId: "ax_applicationid",
        relatedEntity: "ax_organisation",
        relatedId: "ax_organisationid",
        relatedName: "ax_organisationname",
    },
    {
        key: "itcomponent",
        label: "IT Component",
        intersect: "ax_application_ax_itcomponent",
        appId: "ax_applicationid",
        relatedEntity: "ax_itcomponent",
        relatedId: "ax_itcomponentid",
        relatedName: "ax_itcomponentname",
    },
    {
        key: "businesscontext",
        label: "Business Context",
        intersect: "ax_businesscontext_ax_application",
        appId: "ax_applicationid",
        relatedEntity: "ax_businesscontext",
        relatedId: "ax_businesscontextid",
        relatedName: "ax_businesscontextname",
    },
    {
        key: "dataobject",
        label: "Data Object",
        intersect: "ax_dataobject_ax_application",
        appId: "ax_applicationid",
        relatedEntity: "ax_dataobject",
        relatedId: "ax_dataobjectid",
        relatedName: "ax_dataobjectname",
    },
    {
        key: "interfaceprovider",
        label: "Interface (Provider)",
        intersect: "ax_interface_ax_applicationprovider",
        appId: "ax_applicationid",
        relatedEntity: "ax_interface",
        relatedId: "ax_interfaceid",
        relatedName: "ax_interfacename",
    },
    {
        key: "interfaceconsumer",
        label: "Interface (Consumer)",
        intersect: "ax_interface_ax_applicationconsumer",
        appId: "ax_applicationid",
        relatedEntity: "ax_interface",
        relatedId: "ax_interfaceid",
        relatedName: "ax_interfacename",
    },
];

const BUSINESSCAPABILITY_RELATIONSHIPS: RelationshipOption[] = [
    {
        key: "application",
        label: "Application",
        intersect: "ax_application_ax_businesscapability",
        appId: "ax_businesscapabilityid",
        relatedEntity: "ax_application",
        relatedId: "ax_applicationid",
        relatedName: "ax_name",
    },
    {
        key: "organisation",
        label: "Organisation",
        intersect: "ax_businesscapability_ax_organisation",
        appId: "ax_businesscapabilityid",
        relatedEntity: "ax_organisation",
        relatedId: "ax_organisationid",
        relatedName: "ax_organisationname",
    },
    {
        key: "businesscontext",
        label: "Business Context",
        intersect: "ax_businesscapability_ax_businesscontex",
        appId: "ax_businesscapabilityid",
        relatedEntity: "ax_businesscontext",
        relatedId: "ax_businesscontextid",
        relatedName: "ax_businesscontextname",
    },
    {
        key: "itcomponent",
        label: "IT Component",
        intersect: "ax_businesscapability_ax_itcomponent",
        appId: "ax_businesscapabilityid",
        relatedEntity: "ax_itcomponent",
        relatedId: "ax_itcomponentid",
        relatedName: "ax_itcomponentname",
    },
];

const ITCOMPONENT_RELATIONSHIPS: RelationshipOption[] = [
    {
        key: "application",
        label: "Application",
        intersect: "ax_application_ax_itcomponent",
        appId: "ax_itcomponentid",
        relatedEntity: "ax_application",
        relatedId: "ax_applicationid",
        relatedName: "ax_name",
    },
    {
        key: "businesscapability",
        label: "Business Capability",
        intersect: "ax_businesscapability_ax_itcomponent",
        appId: "ax_itcomponentid",
        relatedEntity: "ax_businesscapability",
        relatedId: "ax_businesscapabilityid",
        relatedName: "ax_businesscapability1",
    },
    {
        key: "businesscontext",
        label: "Business Context",
        intersect: "ax_itcomponent_ax_businesscontext",
        appId: "ax_itcomponentid",
        relatedEntity: "ax_businesscontext",
        relatedId: "ax_businesscontextid",
        relatedName: "ax_businesscontextname",
    },
    {
        key: "interface",
        label: "Interface",
        intersect: "ax_itcomponent_ax_interface",
        appId: "ax_itcomponentid",
        relatedEntity: "ax_interface",
        relatedId: "ax_interfaceid",
        relatedName: "ax_interfacename",
    },
    {
        key: "organisation",
        label: "Organisation",
        intersect: "ax_itcomponent_ax_organisation",
        appId: "ax_itcomponentid",
        relatedEntity: "ax_organisation",
        relatedId: "ax_organisationid",
        relatedName: "ax_organisationname",
    },
    {
        key: "techcategory",
        label: "Tech Category",
        intersect: "ax_itcomponent_ax_techcategory",
        appId: "ax_itcomponentid",
        relatedEntity: "ax_techcategory",
        relatedId: "ax_techcategoryid",
        relatedName: "ax_name",
    },
    {
        key: "techcapability",
        label: "Tech Capability",
        intersect: "ax_itcomponent_ax_techcapability",
        appId: "ax_itcomponentid",
        relatedEntity: "ax_techcapability",
        relatedId: "ax_techcapabilityid",
        relatedName: "ax_techcapability1",
    },
];

const DEFAULT_MATRIX_VIEWS: MatrixViewDefinition[] = [
    {
        key: "application",
        title: "Application",
        description: "Matrix view of applications by capability, organisation, lifecycle, and more.",
        entityName: "ax_application",
        primaryId: "ax_applicationid",
        columns: [
            { name: "ax_applicationid", displayName: "ApplicationID", dataType: "UniqueIdentifier" },
            { name: "ax_name", displayName: "Name", dataType: "SingleLine.Text" },
            { name: "ax_rpriority", displayName: "6R Priority", dataType: "OptionSet" },
            { name: "ax_rriskcomplexity", displayName: "6R Risk / Complexity", dataType: "OptionSet" },
            { name: "ax_rstrategy", displayName: "6R Strategy", dataType: "OptionSet" },
            { name: "ax_businesscriticality", displayName: "Business Criticality", dataType: "OptionSet" },
            { name: "ax_functionalfit", displayName: "Functional Fit", dataType: "OptionSet" },
            { name: "ax_hostingtype", displayName: "Hosting Type", dataType: "OptionSet" },
            { name: "ax_lifecyclestatus", displayName: "Lifecycle Status", dataType: "OptionSet" },
            { name: "ax_ssoavailability", displayName: "SSO Availability", dataType: "OptionSet" },
            { name: "ax_ssoimplementationstatus", displayName: "SSO Implementation Status", dataType: "OptionSet" },
            { name: "ax_subtype", displayName: "Subtype", dataType: "OptionSet" },
            { name: "ax_technicalfit", displayName: "Technical Fit", dataType: "OptionSet" },
            { name: "ax_time", displayName: "TIME", dataType: "OptionSet" },
        ],
        displayCandidates: ["ApplicationDisplay", "ax_name"],
        yAxisCandidates: ["ApplicationYAxis", "ax_functionalfit"],
        xAxisCandidates: ["ApplicationXAxis", "ax_technicalfit"],
        viewCandidates: ["ApplicationView", "ax_lifecyclestatus"],
    },
    {
        key: "businesscapability",
        title: "Business Capability",
        description: "Matrix view of business capabilities by level, maturity, lifecycle, and more.",
        entityName: "ax_businesscapability",
        primaryId: "ax_businesscapabilityid",
        columns: [
            { name: "ax_businesscapabilityid", displayName: "Business Capability", dataType: "UniqueIdentifier" },
            { name: "ax_businesscapability1", displayName: "Business Capability", dataType: "SingleLine.Text" },
            { name: "ax_attribute", displayName: "Attribute", dataType: "OptionSet" },
            { name: "ax_currentmaturity", displayName: "Current Maturity", dataType: "OptionSet" },
            { name: "ax_delivery", displayName: "Delivery", dataType: "OptionSet" },
            { name: "ax_lifecyclestatus", displayName: "Lifecycle Status", dataType: "OptionSet" },
            { name: "ax_strategicimportance", displayName: "Strategic Importance", dataType: "OptionSet" },
            { name: "ax_subtype", displayName: "Subtype", dataType: "OptionSet" },
            { name: "ax_targetmaturity", displayName: "Target Maturity", dataType: "OptionSet" },
        ],
        displayCandidates: ["BusinessCapabilityDisplay", "ax_businesscapability1"],
        yAxisCandidates: ["BusinessCapabilityYAxis", "ax_currentmaturity"],
        xAxisCandidates: ["BusinessCapabilityXAxis", "ax_targetmaturity"],
        viewCandidates: ["BusinessCapabilityView", "ax_lifecyclestatus"],
    },
    {
        key: "itcomponent",
        title: "IT Component",
        description: "Matrix view of IT components by subtype, hosting, and more.",
        entityName: "ax_itcomponent",
        primaryId: "ax_itcomponentid",
        columns: [
            { name: "ax_itcomponentid", displayName: "IT Component", dataType: "UniqueIdentifier" },
            { name: "ax_itcomponentname", displayName: "IT Component Name", dataType: "SingleLine.Text" },
            { name: "ax_hostingtype", displayName: "Hosting Type", dataType: "OptionSet" },
            { name: "ax_ssostatus", displayName: "SSO Status", dataType: "OptionSet" },
            { name: "ax_subtype", displayName: "Subtype", dataType: "OptionSet" },
            { name: "ax_technicalfit", displayName: "Technical Fit", dataType: "OptionSet" },
            { name: "ax_timeclassification", displayName: "Time Classification", dataType: "OptionSet" },
        ],
        displayCandidates: ["ITComponentDisplay", "ax_itcomponentname"],
        yAxisCandidates: ["ITComponentYAxis", "ax_technicalfit"],
        xAxisCandidates: ["ITComponentXAxis", "ax_timeclassification"],
        viewCandidates: ["ITComponentView", "ax_ssostatus"],
    },
];

export class Report implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private _container!: HTMLDivElement;
    private _root!: HTMLDivElement;
    private _matrixViewGrid!: HTMLDivElement;
    private _defaultReportsTitle!: HTMLHeadingElement;
    private _titleEl!: HTMLHeadingElement;
    private _subtitleEl!: HTMLParagraphElement;
    private _backBtn!: HTMLButtonElement;
    private _notifyOutputChanged!: () => void;
    private _toolbar!: HTMLDivElement;
    private _newReportHeaderBtn!: HTMLButtonElement;
    private _saveConfigBtn!: HTMLButtonElement;
    private _body!: HTMLDivElement;
    private _tableWrapper!: HTMLDivElement;
    private _diagPanel!: HTMLDivElement;
    private _selectorPanel!: HTMLDivElement;
    private _savedReportsSection!: HTMLDivElement;
    private _createReportSection!: HTMLDivElement;
    private _reportNameInput!: HTMLInputElement;
    private _reportNameCounter!: HTMLSpanElement;
    private _reportTypeSelect!: HTMLSelectElement;
    private _reportDescriptionInput!: HTMLTextAreaElement;
    private _reportSaveButton!: HTMLButtonElement;
    private _reportCancelButton!: HTMLButtonElement;
    private _savedReportsList!: HTMLDivElement;
    private _savedReports: SavedReport[] = [];
    private _savedReportsLoading = false;
    private _savedReportsError = "";
    private _stateByMatrixKey = new Map<string, MatrixState>();
    private _useStackedView: boolean | null = null;
    private _activeMatrixKey = "";
    private _viewMode: "selector" | "report" = "selector";
    private _selectorPageMode: "list" | "create" = "list";
    private _initialModeSet = false;
    private _availableMatrixViews: MatrixViewDefinition[] = DEFAULT_MATRIX_VIEWS;
    private _latestContext: ComponentFramework.Context<IInputs> | null = null;
    private _lastMatrix: {
        rowLabels: string[];
        colLabels: string[];
        cells: Map<string, Map<string, string[]>>;
        displayMap: Map<string, string>;
        viewValueMap: Map<string, string>;
    } | null = null;
    private _lastDatasetSnapshot: {
        matrixKey: string;
        sortedRecordIds: string[];
        records: RecordMap;
        displayCol: string | null;
    } | null = null;
    private _configPanelOpen = false;
    private _configPanel!: HTMLDivElement;
    private _configRowSelect!: HTMLSelectElement;
    private _configColSelect!: HTMLSelectElement;
    private _configViewSelect!: HTMLSelectElement;
    private _configDisplayModeSelect!: HTMLSelectElement;
    private _showCounts = true;
    private _showEmptyCells = true;
    private _densityMode: "compact" | "comfortable" | "spacious" = "comfortable";
    private _statusConfig: { label: string; color: string; legendColor?: string }[] = [];
    /** Per-label colors for Y-axis (row headers). Built from row labels when matrix is built. */
    private _rowAxisConfig: { label: string; color: string }[] = [];
    /** Per-label colors for X-axis (column headers). Built from column labels when matrix is built. */
    private _colAxisConfig: { label: string; color: string }[] = [];
    private _viewColumn = "";
    private _viewChoiceOrder: string[] = [];
    private _filterPanelOpen = false;
    private _filterPanel!: HTMLDivElement;
    private _morePanelOpen = false;
    private _morePanel!: HTMLDivElement;
    private _filterColumnSelect!: HTMLSelectElement;
    private _filterValueList!: HTMLDivElement;
    private _filterColumn = "";
    private _filterSelectedValues = new Set<string>();
    private _allColumnOptions: { name: string; displayName: string; dataType?: string | number }[] = [];
    private _appCountEl!: HTMLSpanElement;
    private _activeReportId = "";
    private _reportConfigById = new Map<string, ReportConfiguration | null>();
    private _reportConfigInFlight = new Set<string>();
    private _activeReportName = "";
    private _reportNameById = new Map<string, string>();
    private _configAppliedForReportId = new Set<string>();
    private _relationshipCache = new Map<string, Map<string, string[]>>();
    private _relationshipInFlight = new Set<string>();
    private _webApiCache = new Map<string, { columns: ColumnOption[]; sortedRecordIds: string[]; records: RecordMap }>();
    private _webApiErrors = new Map<string, string>();
    private _webApiInFlight = new Set<string>();
    private _webApiLastFetchAt = new Map<string, string>();

    constructor() {
        for (const mv of DEFAULT_MATRIX_VIEWS) {
            this._stateByMatrixKey.set(mv.key, { selectedXColumn: "", selectedYColumn: "" });
        }
    }

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        _state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
        this._container = container;
        this._notifyOutputChanged = notifyOutputChanged;
        context.mode.trackContainerResize(true);

        const root = document.createElement("div");
        root.className = "matrix-report-container";

        const header = document.createElement("header");
        header.className = "matrix-report-header";

        const headerLeft = document.createElement("div");
        headerLeft.className = "matrix-report-header-left matrix-report-exportable";
        const titleRow = document.createElement("div");
        titleRow.className = "matrix-report-title-row";
        const title = document.createElement("h1");
        title.className = "matrix-report-title";
        title.textContent = "Matrix Views";
        title.setAttribute("tabindex", "-1");
        this._titleEl = title;
        const appCountSpan = document.createElement("span");
        appCountSpan.className = "matrix-report-app-count";
        appCountSpan.textContent = "0 records";
        this._appCountEl = appCountSpan;
        titleRow.appendChild(title);
        titleRow.appendChild(appCountSpan);
        headerLeft.appendChild(titleRow);
        const subtitle = document.createElement("p");
        subtitle.className = "matrix-report-subtitle";
        subtitle.textContent = "Choose a matrix to visualise entities across two dimensions with color coding and filters.";
        this._subtitleEl = subtitle;
        headerLeft.appendChild(subtitle);

        const headerRight = document.createElement("div");
        headerRight.className = "matrix-report-header-right matrix-report-actions-only";
        this._newReportHeaderBtn = document.createElement("button");
        this._newReportHeaderBtn.type = "button";
        this._newReportHeaderBtn.className = "matrix-config-button matrix-new-report-button";
        this._newReportHeaderBtn.textContent = "New Report";
        this._newReportHeaderBtn.addEventListener("click", () => this._showCreateReportForm());
        headerRight.appendChild(this._newReportHeaderBtn);
        this._toolbar = document.createElement("div");
        this._toolbar.className = "matrix-report-toolbar";
        this._backBtn = document.createElement("button");
        this._backBtn.type = "button";
        this._backBtn.className = "matrix-config-button matrix-back-button";
        this._backBtn.innerHTML = ICON_BACK_SVG + "<span>Back to Matrix Views</span>";
        this._backBtn.addEventListener("click", () => {
            this._viewMode = "selector";
            this._closeDropdowns();
            const active = this._getMatrixViews().find((v) => v.key === this._activeMatrixKey) ?? DEFAULT_MATRIX_VIEWS[0];
            this._applyViewMode(active);
            if (this._latestContext) this.updateView(this._latestContext);
        });
        this._toolbar.appendChild(this._backBtn);

        const configWrap = document.createElement("div");
        configWrap.className = "matrix-toolbar-dropdown-wrap";
        const configBtn = document.createElement("button");
        configBtn.type = "button";
        configBtn.className = "matrix-config-button";
        configBtn.innerHTML = ICON_GEAR_SVG + "<span>Configure Matrix</span>";
        configBtn.setAttribute("aria-label", "Configure Matrix");
        configBtn.addEventListener("click", (e) => { e.stopPropagation(); this._toggleConfigPanel(); });
        this._configPanel = document.createElement("div");
        this._configPanel.className = "matrix-config-panel matrix-config-dropdown";
        this._configPanel.hidden = true;
        this._buildConfigPanelContent();
        configWrap.appendChild(configBtn);
        configWrap.appendChild(this._configPanel);
        this._toolbar.appendChild(configWrap);

        const filterWrap = document.createElement("div");
        filterWrap.className = "matrix-toolbar-dropdown-wrap";
        const filterBtn = document.createElement("button");
        filterBtn.type = "button";
        filterBtn.className = "matrix-config-button matrix-filter-button";
        filterBtn.innerHTML = ICON_FILTER_SVG + "<span>Filter</span>";
        filterBtn.setAttribute("aria-label", "Filter records");
        filterBtn.addEventListener("click", (e) => { e.stopPropagation(); this._toggleFilterPanel(); });
        this._filterPanel = document.createElement("div");
        this._filterPanel.className = "matrix-config-panel matrix-filter-panel matrix-config-dropdown";
        this._filterPanel.hidden = true;
        this._buildFilterPanelContent();
        filterWrap.appendChild(filterBtn);
        filterWrap.appendChild(this._filterPanel);
        this._toolbar.appendChild(filterWrap);

        this._saveConfigBtn = document.createElement("button");
        this._saveConfigBtn.type = "button";
        this._saveConfigBtn.className = "matrix-config-button matrix-save-config-button";
        this._saveConfigBtn.textContent = "Save Configuration";
        this._saveConfigBtn.addEventListener("click", () => this._saveReportConfiguration());
        this._toolbar.appendChild(this._saveConfigBtn);

        const moreWrap = document.createElement("div");
        moreWrap.className = "matrix-toolbar-dropdown-wrap";
        const moreBtn = document.createElement("button");
        moreBtn.type = "button";
        moreBtn.className = "matrix-config-button matrix-more-button";
        moreBtn.innerHTML = ICON_ELLIPSIS_SVG;
        moreBtn.setAttribute("aria-label", "More options");
        moreBtn.addEventListener("click", (e) => { e.stopPropagation(); this._toggleMorePanel(); });
        this._morePanel = document.createElement("div");
        this._morePanel.className = "matrix-config-panel matrix-more-panel matrix-config-dropdown";
        this._morePanel.hidden = true;
        this._buildMorePanelContent();
        moreWrap.appendChild(moreBtn);
        moreWrap.appendChild(this._morePanel);
        this._toolbar.appendChild(moreWrap);

        headerRight.appendChild(this._toolbar);
        header.appendChild(headerLeft);
        header.appendChild(headerRight);
        root.appendChild(header);

        const contentCard = document.createElement("div");
        contentCard.className = "matrix-report-content matrix-report-exportable";

        this._matrixViewGrid = document.createElement("div");
        this._matrixViewGrid.className = "matrix-view-grid";
        this._defaultReportsTitle = document.createElement("h2");
        this._defaultReportsTitle.className = "matrix-section-title";
        this._defaultReportsTitle.textContent = "Default Reports";
        contentCard.appendChild(this._defaultReportsTitle);
        contentCard.appendChild(this._matrixViewGrid);

        this._diagPanel = document.createElement("div");
        this._diagPanel.className = "matrix-debug-panel";
        this._diagPanel.hidden = true;
        contentCard.appendChild(this._diagPanel);

        this._selectorPanel = document.createElement("div");
        this._selectorPanel.className = "matrix-selector-panel";

        this._savedReportsSection = document.createElement("div");
        this._savedReportsSection.className = "matrix-saved-reports";
        const savedHeader = document.createElement("div");
        savedHeader.className = "matrix-saved-reports-header";
        const savedTitle = document.createElement("h2");
        savedTitle.className = "matrix-saved-reports-title";
        savedTitle.textContent = "Saved Reports";
        savedHeader.appendChild(savedTitle);
        this._savedReportsSection.appendChild(savedHeader);

        this._savedReportsList = document.createElement("div");
        this._savedReportsList.className = "matrix-saved-reports-list";
        this._savedReportsSection.appendChild(this._savedReportsList);

        this._createReportSection = document.createElement("div");
        this._createReportSection.className = "matrix-create-report";
        this._createReportSection.hidden = true;
        const createHeader = document.createElement("div");
        createHeader.className = "matrix-create-header";
        const createTitle = document.createElement("h2");
        createTitle.className = "matrix-saved-reports-title";
        createTitle.textContent = "New Matrix Report";
        createHeader.appendChild(createTitle);
        const hero = document.createElement("div");
        hero.className = "matrix-create-hero";
        hero.innerHTML = ICON_MATRIX_SVG;

        const formGrid = document.createElement("div");
        formGrid.className = "matrix-create-grid";

        const nameField = document.createElement("div");
        nameField.className = "matrix-form-field";
        const nameLabel = document.createElement("label");
        nameLabel.className = "matrix-form-label";
        nameLabel.textContent = "Report Name";
        this._reportNameInput = document.createElement("input");
        this._reportNameInput.type = "text";
        this._reportNameInput.className = "matrix-form-input";
        this._reportNameInput.placeholder = "Enter report name";
        this._reportNameInput.maxLength = 255;
        this._reportNameCounter = document.createElement("span");
        this._reportNameCounter.className = "matrix-form-counter";
        this._reportNameCounter.textContent = "0 / 255";
        this._reportNameInput.addEventListener("input", () => {
            const len = this._reportNameInput.value.length;
            this._reportNameCounter.textContent = `${len} / 255`;
        });
        nameField.appendChild(nameLabel);
        nameField.appendChild(this._reportNameInput);
        nameField.appendChild(this._reportNameCounter);

        const typeField = document.createElement("div");
        typeField.className = "matrix-form-field";
        const typeLabel = document.createElement("label");
        typeLabel.className = "matrix-form-label";
        typeLabel.textContent = "Report Type";
        this._reportTypeSelect = document.createElement("select");
        this._reportTypeSelect.className = "matrix-form-select";
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select report type";
        this._reportTypeSelect.appendChild(placeholder);
        typeField.appendChild(typeLabel);
        typeField.appendChild(this._reportTypeSelect);

        formGrid.appendChild(nameField);
        formGrid.appendChild(typeField);

        const descField = document.createElement("div");
        descField.className = "matrix-form-field matrix-form-field-full";
        const descLabel = document.createElement("label");
        descLabel.className = "matrix-form-label";
        descLabel.textContent = "Description (Optional)";
        this._reportDescriptionInput = document.createElement("textarea");
        this._reportDescriptionInput.className = "matrix-form-textarea";
        this._reportDescriptionInput.placeholder = "Add a short description";
        this._reportDescriptionInput.rows = 5;
        descField.appendChild(descLabel);
        descField.appendChild(this._reportDescriptionInput);
        const actionsRow = document.createElement("div");
        actionsRow.className = "matrix-form-actions";
        this._reportSaveButton = document.createElement("button");
        this._reportSaveButton.type = "button";
        this._reportSaveButton.className = "matrix-config-button matrix-report-save";
        this._reportSaveButton.textContent = "Save";
        this._reportSaveButton.addEventListener("click", () => this._handleCreateReport());
        this._reportCancelButton = document.createElement("button");
        this._reportCancelButton.type = "button";
        this._reportCancelButton.className = "matrix-config-button matrix-report-cancel";
        this._reportCancelButton.textContent = "Cancel";
        this._reportCancelButton.addEventListener("click", () => this._showSavedReports());
        actionsRow.appendChild(this._reportSaveButton);
        actionsRow.appendChild(this._reportCancelButton);

        this._createReportSection.appendChild(createHeader);
        this._createReportSection.appendChild(hero);
        this._createReportSection.appendChild(formGrid);
        this._createReportSection.appendChild(descField);
        this._createReportSection.appendChild(actionsRow);

        this._selectorPanel.appendChild(this._savedReportsSection);
        this._selectorPanel.appendChild(this._createReportSection);
        contentCard.appendChild(this._selectorPanel);

        this._body = document.createElement("div");
        this._body.className = "matrix-report-body";
        this._tableWrapper = document.createElement("div");
        this._body.appendChild(this._tableWrapper);

        contentCard.appendChild(this._body);
        root.appendChild(contentCard);

        this._root = root;
        container.appendChild(root);
        this._renderMatrixSelectorCards();
        this._diagPanel.textContent = "Diagnostics: waiting for first load.";
    }

    private _getStateForMatrix(matrixKey: string): MatrixState {
        let state = this._stateByMatrixKey.get(matrixKey);
        if (!state) {
            state = { selectedXColumn: "", selectedYColumn: "" };
            this._stateByMatrixKey.set(matrixKey, state);
        }
        return state;
    }

    private _getTextInput(context: ComponentFramework.Context<IInputs>, name: string): string {
        const p = context.parameters as unknown as Record<string, { raw?: string | null }>;
        return (p[name]?.raw ?? "").trim();
    }

    private _getReportIdInput(context: ComponentFramework.Context<IInputs>): string {
        return this._getTextInput(context, "ReportId");
    }

    private _buildReportConfiguration(): ReportConfiguration {
        const state = this._getStateForMatrix(this._activeMatrixKey);
        const filters: ReportConfiguration["filters"] = [];
        if (this._filterColumn && this._filterSelectedValues.size > 0) {
            filters.push({
                field: this._filterColumn,
                operator: "in",
                value: Array.from(this._filterSelectedValues),
            });
        }
        return {
            xAxis: state.selectedXColumn,
            yAxis: state.selectedYColumn,
            selectedView: this._viewColumn,
            filters,
        };
    }

    private _applyReportConfiguration(
        config: ReportConfiguration,
        choiceColumns: ColumnOption[],
        allColumns: ColumnOption[],
        relationshipAxisNames: Set<string>
    ): void {
        const axisNames = new Set<string>([
            ...choiceColumns.map((o) => o.name),
            ...Array.from(relationshipAxisNames),
        ]);
        const allNames = new Set(allColumns.map((o) => o.name));
        const state = this._getStateForMatrix(this._activeMatrixKey);
        if (config.yAxis && axisNames.has(config.yAxis)) state.selectedYColumn = config.yAxis;
        if (config.xAxis && axisNames.has(config.xAxis)) state.selectedXColumn = config.xAxis;
        if (config.selectedView && allNames.has(config.selectedView)) this._viewColumn = config.selectedView;

        this._filterColumn = "";
        this._filterSelectedValues.clear();
        const filter = config.filters?.[0];
        if (filter && typeof filter.field === "string" && allNames.has(filter.field)) {
            this._filterColumn = filter.field;
            const val = filter.value;
            if (Array.isArray(val)) {
                for (const v of val) {
                    if (v !== null && v !== undefined) this._filterSelectedValues.add(String(v));
                }
            } else if (val !== null && val !== undefined) {
                this._filterSelectedValues.add(String(val));
            }
        }
    }

    private _isRelationshipAxis(value: string): boolean {
        return value.startsWith("rel:");
    }

    private _getRelationshipOptionsForMatrix(activeMatrixView: MatrixViewDefinition): { value: string; label: string; def: RelationshipOption }[] {
        let rels: RelationshipOption[] = [];
        if (activeMatrixView.key === "application") rels = APPLICATION_RELATIONSHIPS;
        if (activeMatrixView.key === "businesscapability") rels = BUSINESSCAPABILITY_RELATIONSHIPS;
        if (activeMatrixView.key === "itcomponent") rels = ITCOMPONENT_RELATIONSHIPS;
        return rels.map((rel) => ({
            value: `rel:${rel.key}`,
            label: rel.label,
            def: rel,
        }));
    }

    private async _loadRelationshipMap(
        context: ComponentFramework.Context<IInputs>,
        relDef: RelationshipOption,
        cacheKey: string
    ): Promise<void> {
        if (this._relationshipInFlight.has(cacheKey)) return;
        this._relationshipInFlight.add(cacheKey);
        try {
            const intersect = await context.webAPI.retrieveMultipleRecords(
                relDef.intersect,
                `?$select=${relDef.appId},${relDef.relatedId}`
            );
            const appToRelatedIds = new Map<string, Set<string>>();
            const relatedIds = new Set<string>();
            for (const ent of intersect.entities as Record<string, unknown>[]) {
                const appIdRaw = this._getLookupId(ent, relDef.appId);
                const relIdRaw = this._getLookupId(ent, relDef.relatedId);
                const appId = appIdRaw ? this._normalizeId(appIdRaw) : "";
                const relId = relIdRaw ? this._normalizeId(relIdRaw) : "";
                if (!appId || !relId) continue;
                relatedIds.add(relId);
                let set = appToRelatedIds.get(appId);
                if (!set) {
                    set = new Set<string>();
                    appToRelatedIds.set(appId, set);
                }
                set.add(relId);
            }

            const relatedNameMap = new Map<string, string>();
            if (relatedIds.size > 0) {
                const related = await context.webAPI.retrieveMultipleRecords(
                    relDef.relatedEntity,
                    `?$select=${relDef.relatedId},${relDef.relatedName}`
                );
                for (const ent of related.entities as Record<string, unknown>[]) {
                    const idRaw = this._getStringField(ent, relDef.relatedId);
                    if (!idRaw) continue;
                    const id = this._normalizeId(idRaw);
                    const name = this._getStringField(ent, relDef.relatedName) || idRaw;
                    relatedNameMap.set(id, name);
                }
            }

            const appToNames = new Map<string, string[]>();
            for (const [appId, relIds] of appToRelatedIds) {
                const names: string[] = [];
                for (const relId of relIds) {
                    names.push(relatedNameMap.get(relId) ?? relId);
                }
                appToNames.set(appId, names.length > 0 ? names : [EMPTY_LABEL]);
            }
            this._relationshipCache.set(cacheKey, appToNames);
        } finally {
            this._relationshipInFlight.delete(cacheKey);
            if (this._latestContext) this.updateView(this._latestContext);
        }
    }

    private async _loadReportConfiguration(context: ComponentFramework.Context<IInputs>, reportId: string): Promise<void> {
        if (this._reportConfigInFlight.has(reportId)) return;
        this._reportConfigInFlight.add(reportId);
        try {
            const record = await context.webAPI.retrieveRecord(
                "ax_reportlist",
                reportId,
                "?$select=ax_configuration,ax_reportname"
            );
            const rec = record as Record<string, unknown>;
            const name = this._getStringField(rec, "ax_reportname");
            if (name) {
                this._reportNameById.set(reportId, name);
                if (this._activeReportId === reportId) this._activeReportName = name;
            }
            const raw = rec.ax_configuration;
            if (typeof raw !== "string" || !raw.trim()) {
                this._reportConfigById.set(reportId, null);
            } else {
                try {
                    const parsed = JSON.parse(raw) as ReportConfiguration;
                    this._reportConfigById.set(reportId, parsed);
                } catch {
                    this._reportConfigById.set(reportId, null);
                }
            }
        } catch {
            this._reportConfigById.set(reportId, null);
        } finally {
            this._reportConfigInFlight.delete(reportId);
            if (this._latestContext) this.updateView(this._latestContext);
        }
    }

    private async _saveReportConfiguration(): Promise<void> {
        if (!this._latestContext) return;
        const config = this._buildReportConfiguration();
        const payload = { ax_configuration: JSON.stringify(config) };
        try {
            if (!this._activeReportId) {
                const name = window.prompt("Report name");
                if (!name || !name.trim()) return;
                const active = this._getMatrixViews().find((v) => v.key === this._activeMatrixKey) ?? DEFAULT_MATRIX_VIEWS[0];
                const created = await this._latestContext.webAPI.createRecord("ax_reportlist", {
                    ax_reportname: name.trim(),
                    ax_reporttype: active.title,
                    ax_reporttypelogicalname: active.entityName,
                    ax_reportcategory: MATRIX_REPORT_CATEGORY,
                    ax_configuration: JSON.stringify(config),
                });
                this._reportConfigById.set(created?.id ?? "", config);
                this._activeReportName = name.trim();
                this._activeReportId = created?.id ?? "";
            } else {
                await this._latestContext.webAPI.updateRecord("ax_reportlist", this._activeReportId, payload);
                this._reportConfigById.set(this._activeReportId, config);
            }
            this._viewMode = "selector";
            this._selectorPageMode = "list";
            const active = this._getMatrixViews().find((v) => v.key === this._activeMatrixKey) ?? DEFAULT_MATRIX_VIEWS[0];
            this._applyViewMode(active);
            if (this._latestContext) this.updateView(this._latestContext);
        } catch {
            // noop: avoid breaking UI on save failure
        }
    }

    private _getMatrixViews(): MatrixViewDefinition[] {
        return this._availableMatrixViews;
    }

    private _findColumnNameByCandidates(columns: ColumnOption[], candidates: string[]): string {
        if (candidates.length === 0) return "";
        const map = new Map<string, string>();
        for (const c of columns) map.set(c.name.trim().toLowerCase(), c.name);
        for (const candidate of candidates) {
            const found = map.get(candidate.trim().toLowerCase());
            if (found) return found;
        }
        return "";
    }

    private _buildWebApiFallbackColumns(activeMatrixView: MatrixViewDefinition): ColumnOption[] {
        const cols = new Map<string, ColumnOption>();
        const put = (name: string, displayName: string, dataType: string | number) => {
            if (!name) return;
            cols.set(name, { name, displayName, dataType });
        };
        for (const col of activeMatrixView.columns) {
            put(col.name, col.displayName ?? col.name, col.dataType ?? "SingleLine.Text");
        }
        return Array.from(cols.values());
    }

    private _queryWebApiForMatrix(
        context: ComponentFramework.Context<IInputs>,
        activeMatrixView: MatrixViewDefinition
    ): void {
        if (!context.webAPI) return;
        if (this._webApiInFlight.has(activeMatrixView.key)) return;
        this._webApiInFlight.add(activeMatrixView.key);

        const logicalCols = this._buildWebApiFallbackColumns(activeMatrixView)
            .map((c) => c.name)
            .filter((n) => n !== activeMatrixView.primaryId);
        const attrs = [activeMatrixView.primaryId, ...logicalCols]
            .map((name) => `<attribute name="${name}" />`)
            .join("");
        const fetchXml = `<fetch top="5000"><entity name="${activeMatrixView.entityName}">${attrs}</entity></fetch>`;

        void context.webAPI.retrieveMultipleRecords(activeMatrixView.entityName, `?fetchXml=${encodeURIComponent(fetchXml)}`)
            .then((result) => {
                const records: RecordMap = {};
                const sortedRecordIds: string[] = [];
                for (const row of result.entities as Record<string, unknown>[]) {
                    const id = String(row[activeMatrixView.primaryId] ?? "");
                    if (!id) continue;
                    records[id] = row;
                    sortedRecordIds.push(id);
                }
                this._webApiCache.set(activeMatrixView.key, {
                    columns: this._buildWebApiFallbackColumns(activeMatrixView),
                    sortedRecordIds,
                    records,
                });
                this._webApiErrors.delete(activeMatrixView.key);
                this._webApiLastFetchAt.set(activeMatrixView.key, new Date().toISOString());
                if (this._latestContext) this.updateView(this._latestContext);
                return undefined;
            })
            .catch((err: unknown) => {
                this._webApiCache.delete(activeMatrixView.key);
                const e = err as { message?: string; status?: number; errorCode?: number; code?: string };
                const details = [
                    e?.code ? `code=${e.code}` : "",
                    e?.errorCode !== undefined ? `errorCode=${e.errorCode}` : "",
                    e?.status !== undefined ? `status=${e.status}` : "",
                    e?.message ? `message=${e.message}` : "",
                ].filter(Boolean).join("; ");
                this._webApiErrors.set(
                    activeMatrixView.key,
                    `Failed to load '${activeMatrixView.title}' from Dataverse Web API. ${details || "Check permissions and schema names."}`
                );
                if (this._latestContext) this.updateView(this._latestContext);
                return undefined;
            })
            .finally(() => {
                this._webApiInFlight.delete(activeMatrixView.key);
                // Re-render after in-flight is cleared; otherwise first open can stay on "Loading..."
                if (this._latestContext) this.updateView(this._latestContext);
            });
    }

    private _resolveActiveMatrixView(context: ComponentFramework.Context<IInputs>): MatrixViewDefinition | null {
        const views = this._getMatrixViews();
        if (views.length === 0) return null;

        const configuredKey = this._getTextInput(context, "MatrixKey").toLowerCase();
        if (!this._activeMatrixKey && configuredKey) {
            this._activeMatrixKey = configuredKey;
        }
        if (!this._activeMatrixKey) {
            this._activeMatrixKey = views[0].key;
        }

        const current = views.find((v) => v.key.toLowerCase() === this._activeMatrixKey.toLowerCase());
        return current ?? views[0];
    }

    private _resolvePageType(context: ComponentFramework.Context<IInputs>): "selector" | "report" {
        const raw = context.parameters.PageType?.raw;
        return String(raw ?? "0") === "1" ? "report" : "selector";
    }

    private _renderMatrixSelectorCards(): void {
        if (!this._matrixViewGrid) return;
        this._matrixViewGrid.innerHTML = "";
        const views = this._getMatrixViews();
        for (const view of views) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "matrix-view-card";
            if (this._viewMode === "report" && view.key === this._activeMatrixKey) card.classList.add("is-active");
            card.setAttribute("aria-label", `Open ${view.title} matrix`);
            card.addEventListener("click", () => {
                this._activeMatrixKey = view.key;
                this._viewMode = "report";
                this._filterSelectedValues.clear();
                this._filterColumn = "";
                this._closeDropdowns();
                this._viewColumn = "";
                this._renderMatrixSelectorCards();
                this._applyViewMode(view);
                if (this._latestContext) this.updateView(this._latestContext);
            });

            const top = document.createElement("div");
            top.className = "matrix-view-card-top";

            const icon = document.createElement("span");
            icon.className = "matrix-view-card-icon";
            icon.innerHTML = ICON_MATRIX_SVG;

            const thumb = document.createElement("div");
            thumb.className = "matrix-view-card-thumb";
            const thumbIcon = document.createElement("span");
            thumbIcon.className = "matrix-view-card-thumb-icon";
            thumbIcon.innerHTML = ICON_MATRIX_SVG;
            thumb.appendChild(thumbIcon);

            const titleWrap = document.createElement("div");
            titleWrap.className = "matrix-view-card-title-wrap";
            const title = document.createElement("span");
            title.className = "matrix-view-card-title";
            title.textContent = view.title;
            const desc = document.createElement("span");
            desc.className = "matrix-view-card-description";
            desc.textContent = view.description;
            titleWrap.appendChild(title);
            titleWrap.appendChild(desc);

            const chevron = document.createElement("span");
            chevron.className = "matrix-view-card-chevron";
            chevron.innerHTML = "&#8250;";

            top.appendChild(icon);
            top.appendChild(titleWrap);
            top.appendChild(chevron);

            const cta = document.createElement("span");
            cta.className = "matrix-view-card-cta";
            cta.textContent = "Open matrix";

            card.appendChild(top);
            card.appendChild(thumb);
            card.appendChild(cta);
            this._matrixViewGrid.appendChild(card);
        }
    }

    private _applySelectorPageMode(): void {
        const isList = this._selectorPageMode === "list";
        this._container.classList.toggle("matrix-selector-create", !isList);
        this._defaultReportsTitle.hidden = true;
        this._matrixViewGrid.hidden = true;
        this._savedReportsSection.hidden = !isList;
        this._createReportSection.hidden = isList;
        this._matrixViewGrid.style.display = "none";
        this._savedReportsSection.style.display = isList ? "flex" : "none";
        this._createReportSection.style.display = isList ? "none" : "flex";
        this._newReportHeaderBtn.hidden = !isList;
        if (isList) {
            this._titleEl.textContent = "Matrix";
            this._subtitleEl.hidden = true;
            this._appCountEl.hidden = true;
        } else {
            this._titleEl.textContent = "New Matrix Report";
            this._subtitleEl.hidden = true;
            this._appCountEl.hidden = true;
        }
    }

    private _getReportTypes(): { key: string; label: string }[] {
        return this._getMatrixViews().map((v) => ({ key: v.key, label: v.title }));
    }

    private _resolveReportTypeKey(typeLogicalName: string): string {
        const key = (typeLogicalName || "").trim().toLowerCase();
        if (!key) return "";
        const view = this._getMatrixViews().find((v) => v.key.toLowerCase() === key || v.entityName.toLowerCase() === key);
        return view?.key ?? "";
    }

    private _resolveReportTypeLabel(typeKeyOrLogical: string, fallback: string): string {
        const key = this._resolveReportTypeKey(typeKeyOrLogical);
        if (!key) return fallback;
        const view = this._getMatrixViews().find((v) => v.key === key);
        return view?.title ?? fallback;
    }

    private _populateReportTypeOptions(): void {
        if (!this._reportTypeSelect) return;
        const current = this._reportTypeSelect.value;
        this._reportTypeSelect.innerHTML = "";
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select report type";
        this._reportTypeSelect.appendChild(placeholder);
        for (const type of this._getReportTypes()) {
            const opt = document.createElement("option");
            opt.value = type.key;
            opt.textContent = type.label;
            if (type.key === current) opt.selected = true;
            this._reportTypeSelect.appendChild(opt);
        }
    }

    private _showCreateReportForm(): void {
        this._selectorPageMode = "create";
        this._reportNameInput.value = "";
        this._reportTypeSelect.value = "";
        if (this._reportDescriptionInput) this._reportDescriptionInput.value = "";
        if (this._reportNameCounter) this._reportNameCounter.textContent = "0 / 255";
        this._savedReportsError = "";
        this._populateReportTypeOptions();
        this._applySelectorPageMode();
    }

    private _showSavedReports(): void {
        this._selectorPageMode = "list";
        this._applySelectorPageMode();
    }

    private _renderSavedReports(): void {
        if (!this._savedReportsList) return;
        this._savedReportsList.innerHTML = "";
        if (this._savedReportsLoading) {
            const msg = document.createElement("div");
            msg.className = "matrix-saved-reports-message";
            msg.textContent = "Loading saved reports...";
            this._savedReportsList.appendChild(msg);
            return;
        }
        if (this._savedReportsError) {
            const msg = document.createElement("div");
            msg.className = "matrix-saved-reports-message matrix-saved-reports-error";
            msg.textContent = this._savedReportsError;
            this._savedReportsList.appendChild(msg);
            return;
        }
        if (this._savedReports.length === 0) {
            const msg = document.createElement("div");
            msg.className = "matrix-saved-reports-message";
            msg.textContent = "No saved reports yet.";
            this._savedReportsList.appendChild(msg);
            return;
        }

        for (const report of this._savedReports) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "matrix-saved-report-card";
            card.addEventListener("click", () => this._navigateToReport(report.typeKey, report.id, report.name));

            const title = document.createElement("div");
            title.className = "matrix-saved-report-name";
            title.textContent = report.name;

            const thumb = document.createElement("div");
            thumb.className = "matrix-saved-report-thumb";
            const thumbIcon = document.createElement("span");
            thumbIcon.className = "matrix-saved-report-thumb-icon";
            thumbIcon.innerHTML = ICON_MATRIX_SVG;
            thumb.appendChild(thumbIcon);

            const footer = document.createElement("div");
            footer.className = "matrix-saved-report-footer";
            const badge = document.createElement("span");
            badge.className = "matrix-saved-report-badge";
            badge.textContent = report.typeLabel;
            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "matrix-saved-report-delete";
            deleteBtn.setAttribute("aria-label", "Delete report");
            deleteBtn.innerHTML = ICON_TRASH_SVG;
            deleteBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this._deleteSavedReport(report.id);
            });
            footer.appendChild(badge);
            footer.appendChild(deleteBtn);

            card.appendChild(title);
            card.appendChild(thumb);
            card.appendChild(footer);
            this._savedReportsList.appendChild(card);
        }
    }

    private async _deleteSavedReport(reportId?: string): Promise<void> {
        if (!reportId || !this._latestContext) return;
        try {
            await this._latestContext.webAPI.deleteRecord("ax_reportlist", reportId);
            this._savedReports = this._savedReports.filter((r) => r.id !== reportId);
            this._renderSavedReports();
        } catch {
            // noop
        }
    }

    private _navigateToReport(reportKey: string, reportId?: string, reportName?: string): void {
        const view = this._getMatrixViews().find((v) => v.key === reportKey);
        if (!view) return;
        this._activeMatrixKey = view.key;
        this._activeReportId = reportId ?? "";
        if (this._activeReportId) this._configAppliedForReportId.delete(this._activeReportId);
        this._activeReportName = reportName ?? "";
        if (this._activeReportId && this._activeReportName) {
            this._reportNameById.set(this._activeReportId, this._activeReportName);
        }
        this._viewMode = "report";
        this._filterSelectedValues.clear();
        this._filterColumn = "";
        this._closeDropdowns();
        this._viewColumn = "";
        this._renderMatrixSelectorCards();
        this._applyViewMode(view);
        if (this._latestContext) this.updateView(this._latestContext);
    }

    private _getStringField(entity: Record<string, unknown>, key: string): string {
        const val = entity[key];
        return typeof val === "string" ? val : "";
    }

    private _getLookupId(entity: Record<string, unknown>, logicalName: string): string {
        const direct = this._getStringField(entity, logicalName);
        if (direct) return direct;
        return this._getStringField(entity, `_${logicalName}_value`);
    }

    private _normalizeId(id: string): string {
        return id.replace(/[{}]/g, "").trim().toLowerCase();
    }

    private async _loadSavedReports(context: ComponentFramework.Context<IInputs>): Promise<void> {
        if (this._savedReportsLoading) return;
        this._savedReportsLoading = true;
        this._savedReportsError = "";
        this._renderSavedReports();
        try {
            const result = await context.webAPI.retrieveMultipleRecords(
                "ax_reportlist",
                "?$select=ax_reportlistid,ax_reportname,ax_reporttype,ax_reporttypelogicalname,ax_description"
            );
            this._savedReports = result.entities.map((e) => {
                const entity = e as Record<string, unknown>;
                const logical = this._getStringField(entity, "ax_reporttypelogicalname");
                const labelRaw = this._getStringField(entity, "ax_reporttype");
                const resolvedKey = this._resolveReportTypeKey(logical);
                const resolvedLabel = this._resolveReportTypeLabel(logical, labelRaw);
                return {
                    id: this._getStringField(entity, "ax_reportlistid"),
                    name: this._getStringField(entity, "ax_reportname"),
                    typeLabel: resolvedLabel,
                    typeKey: resolvedKey,
                    description: this._getStringField(entity, "ax_description"),
                };
            }).filter((r) => r.name && r.typeKey);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "";
            this._savedReportsError = message ? `Unable to load saved reports: ${message}` : "Unable to load saved reports.";
        } finally {
            this._savedReportsLoading = false;
            this._renderSavedReports();
        }
    }

    private async _handleCreateReport(): Promise<void> {
        if (!this._latestContext) return;
        const name = this._reportNameInput.value.trim();
        const typeKey = this._reportTypeSelect.value;
        const type = this._getReportTypes().find((t) => t.key === typeKey);
        const description = this._reportDescriptionInput?.value.trim() ?? "";
        if (!name) {
            this._savedReportsError = "Report name is required.";
            this._savedReportsLoading = false;
            this._showSavedReports();
            this._renderSavedReports();
            return;
        }
        if (!type) {
            this._savedReportsError = "Report type is required.";
            this._savedReportsLoading = false;
            this._showSavedReports();
            this._renderSavedReports();
            return;
        }

        const context = this._latestContext;
        this._reportSaveButton.disabled = true;
        try {
            const typeView = this._getMatrixViews().find((v) => v.key === type.key);
            const created = await context.webAPI.createRecord("ax_reportlist", {
                ax_reportname: name,
                ax_reporttype: type.label,
                ax_reporttypelogicalname: typeView?.entityName ?? type.key,
                ax_reportcategory: MATRIX_REPORT_CATEGORY,
                ax_description: description || undefined,
            });
            this._showSavedReports();
            await this._loadSavedReports(context);
            this._navigateToReport(type.key, created?.id, name);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "";
            this._savedReportsError = message ? `Unable to save report: ${message}` : "Unable to save report.";
            this._showSavedReports();
            this._renderSavedReports();
        } finally {
            this._reportSaveButton.disabled = false;
        }
    }

    private _applyViewMode(activeMatrixView: MatrixViewDefinition): void {
        const selector = this._viewMode === "selector";
        this._container.classList.toggle("matrix-mode-selector", selector);
        this._container.classList.toggle("matrix-mode-report", !selector);
        this._root.classList.toggle("matrix-mode-selector", selector);
        this._root.classList.toggle("matrix-mode-report", !selector);
        this._backBtn.hidden = selector;
        this._saveConfigBtn.hidden = selector || !this._activeReportId;
        this._selectorPanel.hidden = !selector;
        if (selector) {
            this._applySelectorPageMode();
        } else {
            this._newReportHeaderBtn.hidden = true;
            this._matrixViewGrid.hidden = true;
            this._savedReportsSection.hidden = true;
            this._createReportSection.hidden = true;
        }
        this._body.hidden = selector;
        this._diagPanel.hidden = true; // temporary diagnostics hidden by default
        if (selector) {
            this._titleEl.textContent = "Matrix Reports";
            this._subtitleEl.hidden = true;
            this._appCountEl.hidden = true;
            this._updateHeaderCount(0);
        } else {
            const reportTitle = this._activeReportName || `${activeMatrixView.title} Matrix`;
            this._titleEl.textContent = reportTitle;
            this._subtitleEl.hidden = true;
            this._appCountEl.hidden = false;
        }
    }

    private _renderDiagnostics(activeMatrixView: MatrixViewDefinition): void {
        if (!this._diagPanel) return;
        const inFlight = this._webApiInFlight.has(activeMatrixView.key);
        const error = this._webApiErrors.get(activeMatrixView.key);
        const cached = this._webApiCache.get(activeMatrixView.key);
        const lastFetch = this._webApiLastFetchAt.get(activeMatrixView.key) ?? "n/a";
        const status = inFlight ? "loading" : error ? "error" : cached ? "ready" : "idle";
        const columns = this._buildWebApiFallbackColumns(activeMatrixView).map((c) => c.name).join(", ");
        this._diagPanel.textContent =
            `Diagnostics | matrix=${activeMatrixView.title} | key=${activeMatrixView.key} | entity=${activeMatrixView.entityName} | status=${status} | records=${cached?.sortedRecordIds.length ?? 0} | columns=[${columns}] | lastFetch=${lastFetch}${error ? ` | error=${error}` : ""}`;
        this._diagPanel.classList.remove("is-loading", "is-error");
        if (inFlight) this._diagPanel.classList.add("is-loading");
        if (error) this._diagPanel.classList.add("is-error");
    }

    public updateView(context: ComponentFramework.Context<IInputs>): void {
        this._latestContext = context;
        if (!this._initialModeSet) {
            this._viewMode = this._resolvePageType(context);
            this._initialModeSet = true;
        }
        const activeMatrixView = this._resolveActiveMatrixView(context);
        if (!activeMatrixView) {
            this._showMessage("empty", "No matrix views configured.");
            return;
        }
        this._activeMatrixKey = activeMatrixView.key;
        const reportIdParam = this._getReportIdInput(context);
        const previousReportId = this._activeReportId;
        if (reportIdParam) {
            this._activeReportId = reportIdParam;
            if (this._activeReportId !== previousReportId) {
                this._configAppliedForReportId.delete(this._activeReportId);
            }
            const cachedName = this._reportNameById.get(reportIdParam);
            this._activeReportName = cachedName ?? this._activeReportName;
        } else if (this._viewMode === "selector") {
            this._activeReportId = "";
            this._activeReportName = "";
        }
        this._renderMatrixSelectorCards();
        this._applyViewMode(activeMatrixView);

        if (this._viewMode === "selector") {
            this._populateReportTypeOptions();
            this._showSavedReports();
            this._loadSavedReports(context);
            this._tableWrapper.innerHTML = "";
            return;
        }

        const columns = this._buildWebApiFallbackColumns(activeMatrixView);
        let sortedRecordIds: string[] = [];
        let records: RecordMap = {};
        const matrixState = this._getStateForMatrix(this._activeMatrixKey);
        if (this._useStackedView === null) {
            this._useStackedView = true;
        }
        const isStacked = this._useStackedView;
        const displayColumnInput = this._getTextInput(context, "DisplayColumn");

        if (this._webApiInFlight.has(activeMatrixView.key)) {
            this._lastMatrix = null;
            this._lastDatasetSnapshot = null;
            this._updateHeaderCount(0);
            this._showMessage("loading", "Loading...");
            this._renderDiagnostics(activeMatrixView);
            return;
        }
        const fetchError = this._webApiErrors.get(activeMatrixView.key);
        if (fetchError) {
            this._lastMatrix = null;
            this._lastDatasetSnapshot = null;
            this._updateHeaderCount(0);
            this._showMessage("error", fetchError);
            this._renderDiagnostics(activeMatrixView);
            return;
        }

        const cached = this._webApiCache.get(activeMatrixView.key);
        if (!cached) {
            this._queryWebApiForMatrix(context, activeMatrixView);
            this._lastMatrix = null;
            this._lastDatasetSnapshot = null;
            this._updateHeaderCount(0);
            this._showMessage("loading", "Loading...");
            this._renderDiagnostics(activeMatrixView);
            return;
        }
        const columnOptions: ColumnOption[] = cached.columns;
        sortedRecordIds = cached.sortedRecordIds;
        records = cached.records;
        const preferredY = this._findColumnNameByCandidates(columnOptions, activeMatrixView.yAxisCandidates);
        const preferredX = this._findColumnNameByCandidates(columnOptions, activeMatrixView.xAxisCandidates);
        const preferredDisplay = this._findColumnNameByCandidates(columnOptions, activeMatrixView.displayCandidates);
        const preferredView = this._findColumnNameByCandidates(columnOptions, activeMatrixView.viewCandidates);

        let choiceColumnOptions = columnOptions.filter(isChoiceColumn);
        if (choiceColumnOptions.length === 0 && columnOptions.length >= 2) {
            choiceColumnOptions = columnOptions;
        }
        const relationshipOptions = this._getRelationshipOptionsForMatrix(activeMatrixView);
        const relationshipNames = new Set(relationshipOptions.map((r) => r.value));

        if (this._activeReportId) {
            const cachedConfig = this._reportConfigById.get(this._activeReportId);
            if (cachedConfig === undefined) {
                this._showMessage("loading", "Loading configuration...");
                this._loadReportConfiguration(context, this._activeReportId);
                return;
            }
            if (cachedConfig && !this._configAppliedForReportId.has(this._activeReportId)) {
                this._applyReportConfiguration(cachedConfig, choiceColumnOptions, columnOptions, relationshipNames);
                this._configAppliedForReportId.add(this._activeReportId);
            }
        }

        const choiceNames = new Set(choiceColumnOptions.map((o) => o.name));
        const axisNames = new Set<string>([...choiceNames, ...relationshipNames]);
        const allNames = new Set(columnOptions.map((o) => o.name));
        if (!axisNames.has(matrixState.selectedYColumn)) matrixState.selectedYColumn = "";
        if (!axisNames.has(matrixState.selectedXColumn)) matrixState.selectedXColumn = "";
        if (this._viewColumn && !allNames.has(this._viewColumn)) this._viewColumn = "";

        if (!matrixState.selectedYColumn && preferredY && choiceNames.has(preferredY)) matrixState.selectedYColumn = preferredY;
        if (!matrixState.selectedXColumn && preferredX && choiceNames.has(preferredX)) matrixState.selectedXColumn = preferredX;

        if (choiceColumnOptions.length >= 2 && (!matrixState.selectedYColumn || !matrixState.selectedXColumn)) {
            matrixState.selectedYColumn = matrixState.selectedYColumn || choiceColumnOptions[0].name;
            matrixState.selectedXColumn = matrixState.selectedXColumn || choiceColumnOptions[1].name;
        }
        if (choiceColumnOptions.length >= 2 && matrixState.selectedYColumn === matrixState.selectedXColumn) {
            if (!matrixState.selectedYColumn) {
                matrixState.selectedYColumn = choiceColumnOptions[0].name;
                matrixState.selectedXColumn = choiceColumnOptions[1].name;
            } else {
                matrixState.selectedXColumn = choiceColumnOptions.find((o) => o.name !== matrixState.selectedYColumn)?.name ?? "";
            }
        }

        this._allColumnOptions = columnOptions.map((o) => ({
            name: o.name,
            displayName: o.displayName ?? o.name,
            dataType: o.dataType,
        }));
        if (this._filterColumn && !this._allColumnOptions.some((o) => o.name === this._filterColumn)) {
            this._filterColumn = "";
            this._filterSelectedValues.clear();
        }
        this._refreshConfigPanel(choiceColumnOptions, relationshipOptions);
        this._container.classList.remove("matrix-density-compact", "matrix-density-comfortable", "matrix-density-spacious");
        this._container.classList.add("matrix-density-" + this._densityMode);

        const hasAxisSelection = !!matrixState.selectedYColumn && !!matrixState.selectedXColumn;
        if (!hasAxisSelection) {
            this._lastMatrix = null;
            this._lastDatasetSnapshot = null;
            this._updateHeaderCount(sortedRecordIds.length);
            this._showMessage(
                "empty",
                "Choose one column or relationship for Y-axis (rows) and one for X-axis (columns) in Configure Matrix."
            );
            this._renderDiagnostics(activeMatrixView);
            return;
        }

        const relDefMap = new Map(relationshipOptions.map((r) => [r.value, r.def] as const));
        const yRelDef = relDefMap.get(matrixState.selectedYColumn);
        const xRelDef = relDefMap.get(matrixState.selectedXColumn);
        if ((yRelDef || xRelDef) && this._latestContext) {
            if (yRelDef && !this._relationshipCache.has(matrixState.selectedYColumn)) {
                this._showMessage("loading", "Loading relationships...");
                this._loadRelationshipMap(this._latestContext, yRelDef, matrixState.selectedYColumn);
                return;
            }
            if (xRelDef && !this._relationshipCache.has(matrixState.selectedXColumn)) {
                this._showMessage("loading", "Loading relationships...");
                this._loadRelationshipMap(this._latestContext, xRelDef, matrixState.selectedXColumn);
                return;
            }
        }

        const yCol = matrixState.selectedYColumn;
        const xCol = matrixState.selectedXColumn;
        const displayCol = this._resolveDisplayColumn(displayColumnInput || preferredDisplay, columnOptions);
        if (!this._viewColumn && preferredView) this._viewColumn = preferredView;

        if (sortedRecordIds.length === 0) {
            this._lastMatrix = null;
            this._lastDatasetSnapshot = null;
            this._updateHeaderCount(0);
            this._showMessage("empty", "No records in the connected table for the current view or filters.");
            this._renderDiagnostics(activeMatrixView);
            return;
        }

        this._lastDatasetSnapshot = { matrixKey: this._activeMatrixKey, sortedRecordIds, records, displayCol };
        const filteredRecordIds = this._applyFilterToRecordIds(sortedRecordIds, records);
        if (this._filterPanelOpen) this._refreshFilterPanel(sortedRecordIds, records);

        if (filteredRecordIds.length === 0 && this._filterColumn && this._filterSelectedValues.size > 0) {
            this._lastMatrix = null;
            this._updateHeaderCount(0);
            this._showMessage("empty", "No applications match the current filter. Try changing or clearing the filter.");
            this._renderDiagnostics(activeMatrixView);
            return;
        }

        const viewChoiceOrderRaw = this._getTextInput(context, "ViewChoiceOrder");
        this._viewChoiceOrder = viewChoiceOrderRaw
            ? viewChoiceOrderRaw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean)
            : [];
        const viewCol = this._viewColumn || null;
        const matrix = this._buildMatrix(
            filteredRecordIds,
            records,
            yCol,
            xCol,
            displayCol,
            viewCol,
            true
        );
        this._lastMatrix = matrix;
        this._rowAxisConfig = this._buildAxisColorConfig(matrix.rowLabels, yCol);
        this._colAxisConfig = this._buildAxisColorConfig(matrix.colLabels, xCol);
        if (viewCol) this._buildStatusConfigFromViewColumn(filteredRecordIds, records, viewCol, this._viewChoiceOrder);
        else this._statusConfig = [];
        this._updateHeaderCount(filteredRecordIds.length);
        this._renderMatrix(matrix, isStacked);
        this._renderDiagnostics(activeMatrixView);
    }

    private _resolveDisplayColumn(
        inputName: string,
        columns: ColumnOption[]
    ): string | null {
        if (inputName) {
            const found = columns.some((c) => c.name === inputName);
            return found ? inputName : null;
        }
        const firstText = columns.find(
            (c) =>
                c.dataType === "String" ||
                c.dataType === "SingleLine.Text" ||
                c.dataType === "MultiLine.Text"
        );
        if (firstText) return firstText.name;
        return columns.length > 0 ? (columns[0] as ColumnOption).name : null;
    }

    private _buildMatrix(
        sortedRecordIds: string[],
        records: RecordMap,
        yCol: string,
        xCol: string,
        displayCol: string | null,
        viewCol: string | null,
        isStacked: boolean
    ): { rowLabels: string[]; colLabels: string[]; cells: Map<string, Map<string, string[]>>; displayMap: Map<string, string>; viewValueMap: Map<string, string> } {
        const rowOrder: string[] = [];
        const colOrder: string[] = [];
        const rowSet = new Set<string>();
        const colSet = new Set<string>();
        const cells = new Map<string, Map<string, string[]>>();
        const displayMap = new Map<string, string>();
        const viewValueMap = new Map<string, string>();

        for (const id of sortedRecordIds) {
            const record = records[id];
            if (!record) continue;
            const yVals = this._getAxisValues(record, id, yCol);
            const xVals = this._getAxisValues(record, id, xCol);
            if (viewCol) {
                viewValueMap.set(id, this._getFormattedValue(record, viewCol));
            }
            for (const yVal of yVals) {
                if (!rowSet.has(yVal)) {
                    rowSet.add(yVal);
                    rowOrder.push(yVal);
                }
                let rowMap = cells.get(yVal);
                if (!rowMap) {
                    rowMap = new Map<string, string[]>();
                    cells.set(yVal, rowMap);
                }
                for (const xVal of xVals) {
                    if (!colSet.has(xVal)) {
                        colSet.add(xVal);
                        colOrder.push(xVal);
                    }
                    let list = rowMap.get(xVal);
                    if (!list) {
                        list = [];
                        rowMap.set(xVal, list);
                    }
                    list.push(id);
                }
            }
            if (isStacked && displayCol) {
                const disp = this._getFormattedValue(record, displayCol);
                displayMap.set(id, disp);
            }
        }
        const rowLabels = this._sortAxisLabelsGoodToWorseIfApplicable(rowOrder);
        const colLabels = this._sortAxisLabelsGoodToWorseIfApplicable(colOrder);

        return { rowLabels, colLabels, cells, displayMap, viewValueMap };
    }

    private _getAxisValues(record: MatrixRecord, id: string, axisKey: string): string[] {
        if (this._isRelationshipAxis(axisKey)) {
            const map = this._relationshipCache.get(axisKey);
            const values = map?.get(this._normalizeId(id));
            return values && values.length > 0 ? values : [EMPTY_LABEL];
        }
        return [this._getFormattedValue(record, axisKey)];
    }

    /**
     * For "status-like" choice fields (e.g. Perfect → Appropriate → … → Unreasonable),
     * sort labels good → worse, with (Blank) always last.
     *
     * For non-status fields, keep the original appearance order (but still force Blank last).
     */
    private _sortAxisLabelsGoodToWorseIfApplicable(labels: string[]): string[] {
        const nonBlank = labels.filter((l) => !Report._isBlankLabel(l));
        const blanks = labels.filter((l) => Report._isBlankLabel(l));
        const normalizedMatches = nonBlank.filter((l) => GOOD_TO_WORSE_ORDER.includes(l.trim().toLowerCase())).length;
        const statusLike = nonBlank.length >= 2 && normalizedMatches >= 2 && normalizedMatches / nonBlank.length >= 0.5;

        if (!statusLike) return [...nonBlank, ...blanks];

        const sorted = [...nonBlank].sort((a, b) => {
            const ia = Report._goodToWorseIndex(a);
            const ib = Report._goodToWorseIndex(b);
            if (ia !== ib) return ia - ib;
            return a.localeCompare(b);
        });
        return [...sorted, ...blanks];
    }

    private static _isBlankLabel(label: string): boolean {
        const t = label.trim().toLowerCase();
        return t === "" || t === "(blank)" || t === "blank";
    }

    /** Sort index for good-to-worse legend order; lower = good, higher = worse. Blank is last. */
    private static _goodToWorseIndex(label: string): number {
        if (Report._isBlankLabel(label)) return GOOD_TO_WORSE_ORDER.length + 1;
        const key = label.trim().toLowerCase();
        const i = GOOD_TO_WORSE_ORDER.indexOf(key);
        return i >= 0 ? i : GOOD_TO_WORSE_ORDER.length;
    }

    /** Maps good-to-worse index (0=best .. 7=worst) to HIERARCHY_COLORS index (0=worst, 3=best). */
    private static _hierarchyColorIndex(goodToWorseIndex: number): number {
        if (goodToWorseIndex >= GOOD_TO_WORSE_ORDER.length) return 2; /* unknown -> light green */
        if (goodToWorseIndex <= 1) return 3; /* perfect, fully appropriate -> dark green */
        if (goodToWorseIndex <= 3) return 2; /* appropriate, adequate -> light green */
        if (goodToWorseIndex <= 5) return 1; /* n/a, insufficient -> yellow */
        return 0; /* unreasonable, inappropriate -> red */
    }

    private _getFormattedValue(
        record: MatrixRecord,
        columnName: string
    ): string {
        const dsRecord = record as ComponentFramework.PropertyHelper.DataSetApi.EntityRecord;
        if (typeof dsRecord.getFormattedValue === "function") {
            try {
                const v = dsRecord.getFormattedValue(columnName);
                return v != null && String(v).trim() !== "" ? String(v).trim() : EMPTY_LABEL;
            } catch {
                return EMPTY_LABEL;
            }
        }
        const raw = record as Record<string, unknown>;
        const formatted = raw[`${columnName}@OData.Community.Display.V1.FormattedValue`];
        const value = formatted ?? raw[columnName];
        return value != null && String(value).trim() !== "" ? String(value).trim() : EMPTY_LABEL;
    }

    private _toggleConfigPanel(): void {
        this._configPanelOpen = !this._configPanelOpen;
        this._configPanel.hidden = !this._configPanelOpen;
        if (this._filterPanelOpen) {
            this._filterPanelOpen = false;
            this._filterPanel.hidden = true;
        }
        if (this._morePanelOpen) {
            this._morePanelOpen = false;
            this._morePanel.hidden = true;
        }
        this._bindDropdownCloseIfOpen();
    }

    private _toggleFilterPanel(): void {
        this._filterPanelOpen = !this._filterPanelOpen;
        this._filterPanel.hidden = !this._filterPanelOpen;
        if (this._filterPanelOpen && this._lastDatasetSnapshot) {
            this._refreshFilterPanel(this._lastDatasetSnapshot.sortedRecordIds, this._lastDatasetSnapshot.records);
        }
        if (this._configPanelOpen) {
            this._configPanelOpen = false;
            this._configPanel.hidden = true;
        }
        if (this._morePanelOpen) {
            this._morePanelOpen = false;
            this._morePanel.hidden = true;
        }
        this._bindDropdownCloseIfOpen();
    }

    private _toggleMorePanel(): void {
        this._morePanelOpen = !this._morePanelOpen;
        this._morePanel.hidden = !this._morePanelOpen;
        if (this._configPanelOpen) {
            this._configPanelOpen = false;
            this._configPanel.hidden = true;
        }
        if (this._filterPanelOpen) {
            this._filterPanelOpen = false;
            this._filterPanel.hidden = true;
        }
        this._bindDropdownCloseIfOpen();
    }

    private _boundDropdownClose: ((e: MouseEvent) => void) | null = null;
    private _boundDropdownEscape: ((e: KeyboardEvent) => void) | null = null;

    private _closeDropdowns(): void {
        this._configPanelOpen = false;
        this._configPanel.hidden = true;
        this._filterPanelOpen = false;
        this._filterPanel.hidden = true;
        this._morePanelOpen = false;
        this._morePanel.hidden = true;
        if (this._boundDropdownClose) {
            document.removeEventListener("click", this._boundDropdownClose);
            this._boundDropdownClose = null;
        }
        if (this._boundDropdownEscape) {
            document.removeEventListener("keydown", this._boundDropdownEscape);
            this._boundDropdownEscape = null;
        }
    }

    private _bindDropdownCloseIfOpen(): void {
        if (this._boundDropdownClose) {
            document.removeEventListener("click", this._boundDropdownClose);
            this._boundDropdownClose = null;
        }
        if (this._boundDropdownEscape) {
            document.removeEventListener("keydown", this._boundDropdownEscape);
            this._boundDropdownEscape = null;
        }
        if (!this._configPanelOpen && !this._filterPanelOpen && !this._morePanelOpen) return;
        this._boundDropdownClose = (e: MouseEvent) => {
            const target = e.target as Node;
            if (!this._container.contains(target)) return;
            if (this._configPanel.contains(target) || this._filterPanel.contains(target) || this._morePanel.contains(target)) return;
            const configWrap = this._configPanel.parentElement;
            const filterWrap = this._filterPanel.parentElement;
            const moreWrap = this._morePanel.parentElement;
            if (configWrap?.contains(target) || filterWrap?.contains(target) || moreWrap?.contains(target)) return;
            this._closeDropdowns();
        };
        this._boundDropdownEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") this._closeDropdowns();
        };
        setTimeout(() => {
            document.addEventListener("click", this._boundDropdownClose!);
            document.addEventListener("keydown", this._boundDropdownEscape!);
        }, 0);
    }

    private _buildMorePanelContent(): void {
        const exportBtn = document.createElement("button");
        exportBtn.type = "button";
        exportBtn.className = "matrix-more-menu-item";
        exportBtn.textContent = "Export as Image";
        exportBtn.setAttribute("aria-label", "Export report as image");
        exportBtn.addEventListener("click", () => {
            this._exportAsImage();
            this._closeDropdowns();
        });
        this._morePanel.appendChild(exportBtn);
    }

    /** Exports report title, legend, and matrix content as PNG (excludes action buttons). */
    private _exportAsImage(): void {
        if (!this._root) return;
        const ignoreActions = (el: Element): boolean => {
            return el.classList.contains("matrix-report-actions-only") || !!el.closest(".matrix-report-actions-only");
        };
        html2canvas(this._root, {
            ignoreElements: (element: Element) => ignoreActions(element),
            useCORS: true,
            allowTaint: true,
            scale: 2,
            logging: false,
        }).then((canvas: HTMLCanvasElement) => {
            const link = document.createElement("a");
            link.download = "it-component-framework-report.png";
            link.href = canvas.toDataURL("image/png");
            link.click();
            return;
        }).catch(() => {
            if (typeof this._container.ownerDocument.defaultView?.alert === "function") {
                this._container.ownerDocument.defaultView.alert("Export failed. Please try again.");
            }
        });
    }

    private _buildFilterPanelContent(): void {
        const header = document.createElement("div");
        header.className = "matrix-config-header";
        const title = document.createElement("h3");
        title.className = "matrix-config-title";
        title.textContent = "Filter records";
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "matrix-config-close";
        closeBtn.innerHTML = "&#215;";
        closeBtn.setAttribute("aria-label", "Close");
        closeBtn.addEventListener("click", () => this._closeDropdowns());
        header.appendChild(title);
        header.appendChild(closeBtn);
        this._filterPanel.appendChild(header);

        const content = document.createElement("div");
        content.className = "matrix-config-content";

        const colLabel = document.createElement("label");
        colLabel.className = "matrix-config-label";
        colLabel.textContent = "Filter by column";
        this._filterColumnSelect = document.createElement("select");
        this._filterColumnSelect.className = "matrix-config-select";
        this._filterColumnSelect.addEventListener("change", () => {
            this._filterColumn = this._filterColumnSelect.value;
            this._filterSelectedValues.clear();
            if (this._lastDatasetSnapshot) {
                this._refreshFilterPanel(this._lastDatasetSnapshot.sortedRecordIds, this._lastDatasetSnapshot.records);
            }
        });
        content.appendChild(colLabel);
        content.appendChild(this._filterColumnSelect);

        const valueLabel = document.createElement("label");
        valueLabel.className = "matrix-config-label matrix-config-section-label";
        valueLabel.textContent = "Include records where value is:";
        this._filterValueList = document.createElement("div");
        this._filterValueList.className = "matrix-filter-value-list";
        content.appendChild(valueLabel);
        content.appendChild(this._filterValueList);

        const applyBtn = document.createElement("button");
        applyBtn.type = "button";
        applyBtn.className = "matrix-config-swap";
        applyBtn.textContent = "Apply filter";
        applyBtn.addEventListener("click", () => this._applyFilterAndRefresh());
        content.appendChild(applyBtn);

        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "matrix-config-swap matrix-filter-clear-btn";
        clearBtn.textContent = "Clear filter";
        clearBtn.addEventListener("click", () => this._clearFilterAndRefresh());
        content.appendChild(clearBtn);

        this._filterPanel.appendChild(content);
    }

    private _refreshFilterPanel(sortedRecordIds: string[], records: RecordMap): void {
        const columns = this._getColumnOptionsForFilter();
        this._filterColumnSelect.innerHTML = "";
        const emptyOpt = document.createElement("option");
        emptyOpt.value = "";
        emptyOpt.textContent = "No filter";
        this._filterColumnSelect.appendChild(emptyOpt);
        for (const col of columns) {
            const opt = document.createElement("option");
            opt.value = col.name;
            opt.textContent = col.displayName;
            if (col.name === this._filterColumn) opt.selected = true;
            this._filterColumnSelect.appendChild(opt);
        }
        this._filterColumn = this._filterColumnSelect.value;

        this._filterValueList.innerHTML = "";
        if (!this._filterColumn || sortedRecordIds.length === 0) return;

        const distinct = new Map<string, number>();
        for (const id of sortedRecordIds) {
            const rec = records[id];
            if (!rec) continue;
            const v = this._getFormattedValue(rec, this._filterColumn);
            distinct.set(v, (distinct.get(v) ?? 0) + 1);
        }
        const sortedValues = Array.from(distinct.keys()).sort((a, b) => (Report._isBlankLabel(a) ? 1 : Report._isBlankLabel(b) ? -1 : a.localeCompare(b)));
        for (const value of sortedValues) {
            const count = distinct.get(value) ?? 0;
            const label = document.createElement("label");
            label.className = "matrix-filter-value-item";
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = this._filterSelectedValues.has(value);
            cb.addEventListener("change", () => {
                if (cb.checked) this._filterSelectedValues.add(value);
                else this._filterSelectedValues.delete(value);
            });
            const span = document.createElement("span");
            span.textContent = `${value} (${count})`;
            label.appendChild(cb);
            label.appendChild(span);
            this._filterValueList.appendChild(label);
        }
    }

    /** Filter dropdown shows only choice fields (OptionSet, TwoOptions, Boolean) per platform field types. */
    private _getColumnOptionsForFilter(): { name: string; displayName: string }[] {
        return this._allColumnOptions.filter((col) =>
            isChoiceColumn(col as ColumnOption)
        ).map(({ name, displayName }) => ({ name, displayName }));
    }

    private _applyFilterToRecordIds(sortedRecordIds: string[], records: RecordMap): string[] {
        if (!this._filterColumn || this._filterSelectedValues.size === 0) return sortedRecordIds;
        return sortedRecordIds.filter((id) => {
            const rec = records[id];
            if (!rec) return false;
            const v = this._getFormattedValue(rec, this._filterColumn);
            return this._filterSelectedValues.has(v);
        });
    }

    private _applyFilterAndRefresh(): void {
        this._closeDropdowns();
        this._rebuildMatrixFromSnapshot();
    }

    private _clearFilterAndRefresh(): void {
        this._filterSelectedValues.clear();
        this._filterColumn = "";
        this._filterColumnSelect.value = "";
        this._closeDropdowns();
        this._rebuildMatrixFromSnapshot();
    }

    private _updateHeaderCount(count: number): void {
        if (!this._appCountEl) return;
        this._appCountEl.textContent = count === 1 ? "1 record" : `${count} records`;
    }

    private _buildConfigPanelContent(): void {
        const header = document.createElement("div");
        header.className = "matrix-config-header";
        const title = document.createElement("h3");
        title.className = "matrix-config-title";
        title.textContent = "Matrix Configuration";
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "matrix-config-close";
        closeBtn.innerHTML = "&#215;";
        closeBtn.setAttribute("aria-label", "Close");
        closeBtn.addEventListener("click", () => this._closeDropdowns());
        header.appendChild(title);
        header.appendChild(closeBtn);
        this._configPanel.appendChild(header);

        const content = document.createElement("div");
        content.className = "matrix-config-content";

        const rowLabel = document.createElement("label");
        rowLabel.className = "matrix-config-label";
        rowLabel.textContent = "Row  (Y-axis)";
        this._configRowSelect = document.createElement("select");
        this._configRowSelect.className = "matrix-config-select";
        content.appendChild(rowLabel);
        content.appendChild(this._configRowSelect);

        const colLabel = document.createElement("label");
        colLabel.className = "matrix-config-label";
        colLabel.textContent = "Column  (X-axis)";
        this._configColSelect = document.createElement("select");
        this._configColSelect.className = "matrix-config-select";
        content.appendChild(colLabel);
        content.appendChild(this._configColSelect);

        const viewColLabel = document.createElement("label");
        viewColLabel.className = "matrix-config-label";
        viewColLabel.textContent = "View";
        this._configViewSelect = document.createElement("select");
        this._configViewSelect.className = "matrix-config-select";
        this._configViewSelect.setAttribute("aria-label", "View column for legend and record colors");
        this._configViewSelect.addEventListener("change", () => this._onViewColumnChange());
        content.appendChild(viewColLabel);
        content.appendChild(this._configViewSelect);

        this._configRowSelect.addEventListener("change", () => {
            const state = this._getStateForMatrix(this._activeMatrixKey);
            state.selectedYColumn = this._configRowSelect.value;
            this._rebuildMatrixFromSnapshot();
        });
        this._configColSelect.addEventListener("change", () => {
            const state = this._getStateForMatrix(this._activeMatrixKey);
            state.selectedXColumn = this._configColSelect.value;
            this._rebuildMatrixFromSnapshot();
        });

        const swapBtn = document.createElement("button");
        swapBtn.type = "button";
        swapBtn.className = "matrix-config-swap";
        swapBtn.innerHTML = "&#8644; Swap Rows &amp; Columns";
        swapBtn.addEventListener("click", () => this._swapAxes());
        content.appendChild(swapBtn);

        const displayLabel = document.createElement("label");
        displayLabel.className = "matrix-config-label";
        displayLabel.textContent = "Display Mode";
        this._configDisplayModeSelect = document.createElement("select");
        this._configDisplayModeSelect.className = "matrix-config-select";
        const optRolled = document.createElement("option");
        optRolled.value = "0";
        optRolled.textContent = "Rolled-up";
        const optStacked = document.createElement("option");
        optStacked.value = "1";
        optStacked.textContent = "List records";
        this._configDisplayModeSelect.appendChild(optRolled);
        this._configDisplayModeSelect.appendChild(optStacked);
        this._configDisplayModeSelect.addEventListener("change", () => {
            this._useStackedView = this._configDisplayModeSelect.value === "1";
            if (this._lastMatrix) {
                this._tableWrapper.innerHTML = "";
                this._renderLegend(this._tableWrapper);
                this._renderMatrix(this._lastMatrix, this._useStackedView === true);
            }
        });
        content.appendChild(displayLabel);
        content.appendChild(this._configDisplayModeSelect);

        this._configPanel.appendChild(content);
    }

    private _applyConfigAndRerender(): void {
        this._container.classList.remove("matrix-density-compact", "matrix-density-comfortable", "matrix-density-spacious");
        this._container.classList.add("matrix-density-" + this._densityMode);
        if (this._lastMatrix) {
            this._tableWrapper.innerHTML = "";
            this._renderLegend(this._tableWrapper);
            this._renderMatrix(this._lastMatrix, this._useStackedView === true);
        }
    }

    private _swapAxes(): void {
        const state = this._getStateForMatrix(this._activeMatrixKey);
        const y = state.selectedYColumn;
        const x = state.selectedXColumn;
        if (!y || !x) return;
        state.selectedYColumn = x;
        state.selectedXColumn = y;
        this._configRowSelect.value = x;
        this._configColSelect.value = y;
        this._rebuildMatrixFromSnapshot();
        this._notifyOutputChanged();
    }

    private _refreshConfigPanel(options: ColumnOption[], relationshipOptions: { value: string; label: string }[]): void {
        const state = this._getStateForMatrix(this._activeMatrixKey);
        const yVal = state.selectedYColumn;
        const xVal = state.selectedXColumn;
        const viewVal = this._viewColumn;
        this._configRowSelect.innerHTML = "";
        this._configColSelect.innerHTML = "";
        this._configViewSelect.innerHTML = "";
        const emptyView = document.createElement("option");
        emptyView.value = "";
        emptyView.textContent = "Select view column";
        this._configViewSelect.appendChild(emptyView);
        const makeFieldOpt = (opt: ColumnOption) => {
            const o = document.createElement("option");
            o.value = opt.name;
            o.textContent = opt.displayName ?? opt.name;
            return o;
        };

        if (relationshipOptions.length > 0) {
            const relGroupY = document.createElement("optgroup");
            relGroupY.label = "Relationships";
            const relGroupX = document.createElement("optgroup");
            relGroupX.label = "Relationships";
            for (const rel of relationshipOptions) {
                const oy = document.createElement("option");
                oy.value = rel.value;
                oy.textContent = rel.label;
                if (rel.value === yVal) oy.selected = true;
                relGroupY.appendChild(oy);
                const ox = document.createElement("option");
                ox.value = rel.value;
                ox.textContent = rel.label;
                if (rel.value === xVal) ox.selected = true;
                relGroupX.appendChild(ox);
            }
            this._configRowSelect.appendChild(relGroupY);
            this._configColSelect.appendChild(relGroupX);
        }

        const fieldGroupY = document.createElement("optgroup");
        fieldGroupY.label = "Fields";
        const fieldGroupX = document.createElement("optgroup");
        fieldGroupX.label = "Fields";

        for (const opt of options) {
            const oy = makeFieldOpt(opt);
            if (opt.name === yVal) oy.selected = true;
            fieldGroupY.appendChild(oy);
            const ox = makeFieldOpt(opt);
            if (opt.name === xVal) ox.selected = true;
            fieldGroupX.appendChild(ox);
            const ov = makeFieldOpt(opt);
            if (opt.name === viewVal) ov.selected = true;
            this._configViewSelect.appendChild(ov);
        }
        this._configRowSelect.appendChild(fieldGroupY);
        this._configColSelect.appendChild(fieldGroupX);
        this._configDisplayModeSelect.value = this._useStackedView ? "1" : "0";
    }

    private _rebuildMatrixFromSnapshot(): void {
        const snap = this._lastDatasetSnapshot;
        const state = this._getStateForMatrix(this._activeMatrixKey);
        if (!snap || snap.matrixKey !== this._activeMatrixKey || !state.selectedYColumn || !state.selectedXColumn) return;

        // Live axis changes (from Configure Matrix) also need relationship cache loading.
        const activeMatrixView = this._getMatrixViews().find((v) => v.key === this._activeMatrixKey);
        if (activeMatrixView && this._latestContext) {
            const relationshipOptions = this._getRelationshipOptionsForMatrix(activeMatrixView);
            const relDefMap = new Map(relationshipOptions.map((r) => [r.value, r.def] as const));
            const yRelDef = relDefMap.get(state.selectedYColumn);
            const xRelDef = relDefMap.get(state.selectedXColumn);
            if (yRelDef && !this._relationshipCache.has(state.selectedYColumn)) {
                this._showMessage("loading", "Loading relationships...");
                this._loadRelationshipMap(this._latestContext, yRelDef, state.selectedYColumn);
                return;
            }
            if (xRelDef && !this._relationshipCache.has(state.selectedXColumn)) {
                this._showMessage("loading", "Loading relationships...");
                this._loadRelationshipMap(this._latestContext, xRelDef, state.selectedXColumn);
                return;
            }
        }

        const filteredRecordIds = this._applyFilterToRecordIds(snap.sortedRecordIds, snap.records);
        const viewCol = this._viewColumn || null;
        const matrix = this._buildMatrix(
            filteredRecordIds,
            snap.records,
            state.selectedYColumn,
            state.selectedXColumn,
            snap.displayCol,
            viewCol,
            true
        );
        this._lastMatrix = matrix;
        this._rowAxisConfig = this._buildAxisColorConfig(matrix.rowLabels, state.selectedYColumn);
        this._colAxisConfig = this._buildAxisColorConfig(matrix.colLabels, state.selectedXColumn);
        if (viewCol) this._buildStatusConfigFromViewColumn(filteredRecordIds, snap.records, viewCol, this._viewChoiceOrder);
        else this._statusConfig = [];
        this._tableWrapper.innerHTML = "";
        this._renderLegend(this._tableWrapper);
        this._renderMatrix(matrix, this._useStackedView === true);
    }

    /** Builds a deterministic label→color config for axis headers (X or Y). (Blank) always last and grey. Uses hierarchy colors (red→yellow→light green→dark green) when labels look like status/category values. */
    private _buildAxisColorConfig(labels: string[], seedKey: string): { label: string; color: string }[] {
        const nonBlank = labels.filter((l) => !Report._isBlankLabel(l));
        const blanks = labels.filter((l) => Report._isBlankLabel(l));
        const order = [...nonBlank, ...blanks];

        const useHierarchy =
            nonBlank.length >= 2 &&
            nonBlank.filter((l) => GOOD_TO_WORSE_ORDER.includes(l.trim().toLowerCase())).length / nonBlank.length >= 0.5;

        if (useHierarchy) {
            return order.map((label) => {
                if (Report._isBlankLabel(label)) return { label, color: BLANK_COLOR };
                const gtwi = Report._goodToWorseIndex(label);
                const hIdx = Report._hierarchyColorIndex(gtwi);
                return { label, color: HIERARCHY_COLORS[hIdx] };
            });
        }

        const palette = AXIS_COLOR_PALETTE;
        const offset = seedKey ? hashStringToInt(seedKey) % palette.length : 0;
        let nonBlankIndex = 0;
        return order.map((label) => {
            if (Report._isBlankLabel(label)) return { label, color: BLANK_COLOR };
            const idx = (offset + nonBlankIndex++) % palette.length;
            return { label, color: palette[idx] };
        });
    }

    private _getAxisColor(label: string, config: { label: string; color: string }[]): string {
        const key = label.trim().toLowerCase();
        const entry = config.find((c) => c.label.trim().toLowerCase() === key);
        return entry?.color ?? "#f3f2f1";
    }

    private _buildStatusConfigFromViewColumn(
        sortedRecordIds: string[],
        records: RecordMap,
        viewCol: string,
        choiceOrderOverride: string[] = []
    ): void {
        const fromData = new Set<string>();
        for (const id of sortedRecordIds) {
            const record = records[id];
            if (!record) continue;
            fromData.add(this._getFormattedValue(record, viewCol));
        }
        let order: string[];
        if (choiceOrderOverride.length > 0) {
            order = [...choiceOrderOverride];
            for (const v of fromData) {
                if (!order.some((o) => o.trim().toLowerCase() === v.trim().toLowerCase())) order.push(v);
            }
        } else {
            order = Array.from(fromData);
        }
        if (!order.some((o) => Report._isBlankLabel(o))) order.push(EMPTY_LABEL);
        const blankLast = (a: string, b: string) => (Report._isBlankLabel(a) ? 1 : Report._isBlankLabel(b) ? -1 : 0);
        order.sort((a, b) => {
            if (Report._isBlankLabel(a) || Report._isBlankLabel(b)) return blankLast(a, b);
            return Report._goodToWorseIndex(a) - Report._goodToWorseIndex(b);
        });

        // Base colors for the View field:
        // - If View == selected X-axis or Y-axis, reuse the axis header colors (so the mapping matches exactly)
        // - Otherwise, build a deterministic mapping seeded by the view field name
        const viewKey = (viewCol ?? "").trim();
        const state = this._getStateForMatrix(this._activeMatrixKey);
        const baseConfig =
            viewKey && viewKey === state.selectedXColumn
                ? this._colAxisConfig
                : viewKey && viewKey === state.selectedYColumn
                    ? this._rowAxisConfig
                    : this._buildAxisColorConfig(order, viewKey || "view");

        this._statusConfig = order.map((label) => {
            const recordColor = Report._isBlankLabel(label) ? BLANK_COLOR : this._getAxisColor(label, baseConfig);
            return {
                label,
                color: recordColor,
                legendColor: Report._isBlankLabel(label) ? BLANK_COLOR : lightenColor(recordColor),
            };
        });
    }

    private _onViewColumnChange(): void {
        this._viewColumn = this._configViewSelect?.value ?? "";
        this._rebuildMatrixFromSnapshot();
    }

    private _getColorIndex(label: string): number {
        const key = label.replace(/\s+/g, " ").trim().toLowerCase();
        const i = this._statusConfig.findIndex((s) => s.label.trim().toLowerCase() === key);
        if (i >= 0) return i;
        if (DEFAULT_LABEL_ALIASES[key] !== undefined) {
            const idx = DEFAULT_LABEL_ALIASES[key];
            return Math.min(idx, Math.max(0, this._statusConfig.length - 1));
        }
        return 0;
    }

    private _renderLegend(container: HTMLDivElement): void {
        if (this._statusConfig.length === 0) return;
        const legend = document.createElement("div");
        legend.className = "matrix-legend";
        for (const leg of this._statusConfig) {
            const item = document.createElement("div");
            item.className = "matrix-legend-item";
            const swatch = document.createElement("span");
            swatch.className = "matrix-legend-swatch";
            swatch.style.backgroundColor = leg.legendColor ?? leg.color;
            const text = document.createElement("span");
            text.className = "matrix-legend-label";
            text.textContent = leg.label;
            item.appendChild(swatch);
            item.appendChild(text);
            legend.appendChild(item);
        }
        container.appendChild(legend);
    }

    private _showMessage(kind: "loading" | "empty" | "error", text: string): void {
        this._tableWrapper.innerHTML = "";
        const div = document.createElement("div");
        div.className = `matrix-report-${kind}`;
        div.textContent = text;
        this._tableWrapper.appendChild(div);
    }

    private _dominantViewValue(ids: string[], viewValueMap: Map<string, string>): string {
        if (ids.length === 0) return EMPTY_LABEL;
        const counts = new Map<string, number>();
        for (const id of ids) {
            const v = viewValueMap.get(id) ?? EMPTY_LABEL;
            counts.set(v, (counts.get(v) ?? 0) + 1);
        }
        let maxCount = 0;
        let dominant = EMPTY_LABEL;
        for (const [val, c] of counts) {
            if (c > maxCount) {
                maxCount = c;
                dominant = val;
            }
        }
        return dominant;
    }

    private _renderMatrix(
        matrix: {
            rowLabels: string[];
            colLabels: string[];
            cells: Map<string, Map<string, string[]>>;
            displayMap: Map<string, string>;
            viewValueMap: Map<string, string>;
        },
        isStacked: boolean
    ): void {
        this._tableWrapper.innerHTML = "";
        this._renderLegend(this._tableWrapper);

        const table = document.createElement("table");
        table.className = "matrix-report-table";
        const viewValueMap = matrix.viewValueMap;
        const hasView = viewValueMap.size > 0;

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");
        const corner = document.createElement("th");
        corner.className = "matrix-report-corner";
        corner.textContent = "";
        headerRow.appendChild(corner);
        const maxColorIdx = Math.max(0, this._statusConfig.length - 1);
        for (const col of matrix.colLabels) {
            const th = document.createElement("th");
            th.className = "matrix-header";
            th.textContent = col;
            const bg = this._getAxisColor(col, this._colAxisConfig);
            th.style.backgroundColor = bg;
            th.style.color = textColorForBackground(bg);
            headerRow.appendChild(th);
        }
        thead.appendChild(headerRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        for (const rowLabel of matrix.rowLabels) {
            const tr = document.createElement("tr");
            const rowHeader = document.createElement("th");
            rowHeader.className = "matrix-row-header";
            rowHeader.textContent = rowLabel;
            const rowBg = this._getAxisColor(rowLabel, this._rowAxisConfig);
            rowHeader.style.backgroundColor = rowBg;
            rowHeader.style.color = textColorForBackground(rowBg);
            tr.appendChild(rowHeader);
            const rowMap = matrix.cells.get(rowLabel);
            for (const colLabel of matrix.colLabels) {
                const ids = rowMap?.get(colLabel) ?? [];
                const td = document.createElement("td");
                td.className = "matrix-cell";
                if (isStacked && ids.length > 0) {
                    const ul = document.createElement("ul");
                    ul.className = "matrix-cell-list";
                    for (const id of ids) {
                        const li = document.createElement("li");
                        const viewVal = viewValueMap.get(id) ?? EMPTY_LABEL;
                        const recColorIdx = Math.min(this._getColorIndex(viewVal), maxColorIdx);
                        const cfg = this._statusConfig[recColorIdx];
                        const recordBg = cfg?.legendColor ?? cfg?.color ?? "";
                        li.textContent = matrix.displayMap.get(id) ?? id;
                        li.style.backgroundColor = recordBg;
                        ul.appendChild(li);
                    }
                    td.appendChild(ul);
                } else {
                    const span = document.createElement("span");
                    span.className = "matrix-cell-count";
                    const showCount = this._showCounts && (this._showEmptyCells || ids.length > 0);
                    span.textContent = showCount ? String(ids.length) : "";
                    td.appendChild(span);
                }
                tr.appendChild(td);
            }
            tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        this._tableWrapper.appendChild(table);
    }

    public getOutputs(): IOutputs {
        return {};
    }

    public destroy(): void {
        if (this._boundDropdownClose) {
            document.removeEventListener("click", this._boundDropdownClose);
            this._boundDropdownClose = null;
        }
        this._container.innerHTML = "";
    }
}
