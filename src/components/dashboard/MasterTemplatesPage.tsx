"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import {
  Check,
  Eye,
  LayoutTemplate,
  Palette,
  PanelBottom,
  PanelTop,
  Pencil,
  Plus,
  Power,
  Trash2,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import AuthGuard from "@/components/dashboard/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import FooterTemplatePreview from "@/components/dashboard/FooterTemplatePreview";
import HeaderTemplatePreview from "@/components/dashboard/HeaderTemplatePreview";
import {
  createMasterTemplate,
  deleteMasterTemplate,
  getMasterTemplates,
  setMasterTemplateActivation,
  updateMasterTemplate,
  type MasterTemplate,
  type MasterTemplateKind,
} from "@/lib/master-templates-api";

type TemplateConfiguration = Record<string, string | boolean>;
type FieldDefinition = {
  key: string;
  label: string;
  type: "color" | "text" | "toggle";
  defaultValue: string | boolean;
};
type SelectDefinition = {
  key: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  defaultValue: string;
  type: "select";
};
type ConfigurationField = FieldDefinition | SelectDefinition;

const fieldDefinitions: Record<MasterTemplateKind, ConfigurationField[]> = {
  "theme-presets": [
    { key: "appearance", label: "Appearance", defaultValue: "light", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }], type: "select" },
    { key: "primaryColor", label: "Primary color", defaultValue: "#157e70", type: "color" },
    { key: "secondaryColor", label: "Secondary color", defaultValue: "#11695e", type: "color" },
    { key: "accentColor", label: "Accent color", defaultValue: "#e9f5f2", type: "color" },
    { key: "backgroundColor", label: "Background color", defaultValue: "#ffffff", type: "color" },
    { key: "surfaceColor", label: "Surface color", defaultValue: "#f7f9f8", type: "color" },
    { key: "textColor", label: "Text color", defaultValue: "#1c302c", type: "color" },
    { key: "headingColor", label: "Heading color", defaultValue: "#1c302c", type: "color" },
    { key: "linkColor", label: "Link color", defaultValue: "#157e70", type: "color" },
    { key: "buttonColor", label: "Button color", defaultValue: "#157e70", type: "color" },
  ],
  "header-templates": [
    { key: "layout", label: "Header layout", defaultValue: "logo-left-navigation-right", options: [
      { value: "logo-left-navigation-right", label: "Logo left, navigation right" },
      { value: "centered-logo", label: "Centered logo and navigation" },
      { value: "logo-navigation-action", label: "Logo, navigation and action button" },
    ], type: "select" },
    { key: "logoPlacement", label: "Logo placement", defaultValue: "left", options: [{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }], type: "select" },
    { key: "websiteNamePlacement", label: "Website name placement", defaultValue: "beside-logo", options: [{ value: "beside-logo", label: "Beside logo" }, { value: "below-logo", label: "Below logo" }, { value: "hidden", label: "Hidden" }], type: "select" },
    { key: "navigationLayout", label: "Navigation layout", defaultValue: "horizontal", options: [{ value: "horizontal", label: "Horizontal" }, { value: "centered", label: "Centered" }, { value: "stacked", label: "Stacked" }], type: "select" },
    { key: "desktopLayout", label: "Desktop layout", defaultValue: "full-navigation", options: [{ value: "full-navigation", label: "Full navigation" }, { value: "compact", label: "Compact" }], type: "select" },
    { key: "tabletLayout", label: "Tablet layout", defaultValue: "compact", options: [{ value: "full-navigation", label: "Full navigation" }, { value: "compact", label: "Compact" }, { value: "menu-button", label: "Menu button" }], type: "select" },
    { key: "mobileLayout", label: "Mobile layout", defaultValue: "logo-menu-button", options: [{ value: "logo-menu-button", label: "Logo with menu button" }, { value: "centered-logo-menu-button", label: "Centered logo with menu button" }], type: "select" },
    { key: "mobileNavigation", label: "Mobile navigation", defaultValue: "drawer", options: [{ value: "drawer", label: "Slide-out drawer" }, { value: "dropdown", label: "Dropdown" }, { value: "expanded", label: "Expanded" }], type: "select" },
    { key: "backgroundColor", label: "Header background", defaultValue: "#ffffff", type: "color" },
    { key: "textColor", label: "Text color", defaultValue: "#1c302c", type: "color" },
    { key: "buttonColor", label: "Button color", defaultValue: "#157e70", type: "color" },
    { key: "buttonTextColor", label: "Button text color", defaultValue: "#ffffff", type: "color" },
    { key: "spacing", label: "Spacing", defaultValue: "comfortable", options: [{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Comfortable" }, { value: "spacious", label: "Spacious" }], type: "select" },
    { key: "alignment", label: "Alignment", defaultValue: "center", options: [{ value: "start", label: "Start" }, { value: "center", label: "Center" }, { value: "between", label: "Space between" }], type: "select" },
    { key: "direction", label: "Direction", defaultValue: "ltr", options: [{ value: "ltr", label: "Left to right" }, { value: "rtl", label: "Right to left" }], type: "select" },
  ],
  "footer-templates": [
    { key: "layout", label: "Footer layout", defaultValue: "three-columns", options: [{ value: "two-columns", label: "Two columns" }, { value: "three-columns", label: "Three columns" }, { value: "four-columns", label: "Four columns" }], type: "select" },
    { key: "logoSection", label: "Logo and description section", defaultValue: true, type: "toggle" },
    { key: "navigationSections", label: "Navigation/link sections", defaultValue: true, type: "toggle" },
    { key: "contactSection", label: "Contact information section", defaultValue: true, type: "toggle" },
    { key: "socialSection", label: "Social media section", defaultValue: false, type: "toggle" },
    { key: "backgroundColor", label: "Background color", defaultValue: "#172e2a", type: "color" },
    { key: "textColor", label: "Text color", defaultValue: "#eaf3f0", type: "color" },
    { key: "linkColor", label: "Link color", defaultValue: "#b7dfd2", type: "color" },
    { key: "spacing", label: "Spacing", defaultValue: "comfortable", options: [{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Comfortable" }, { value: "spacious", label: "Spacious" }], type: "select" },
    { key: "alignment", label: "Alignment", defaultValue: "start", options: [{ value: "start", label: "Start" }, { value: "center", label: "Center" }], type: "select" },
    { key: "direction", label: "Direction", defaultValue: "ltr", options: [{ value: "ltr", label: "Left to right" }, { value: "rtl", label: "Right to left" }], type: "select" },
    { key: "copyrightTemplate", label: "Copyright bar", defaultValue: "© {CURRENT_YEAR} {WEBSITE_NAME}. All Rights Reserved. | Powered by 1Vanta", type: "text" },
    { key: "showPoweredBy", label: "Show Powered by 1Vanta", defaultValue: true, type: "toggle" },
  ],
};

const pageDetails: Record<MasterTemplateKind, { title: string; description: string; eyebrow: string }> = {
  "theme-presets": {
    title: "Theme presets",
    description: "Manage global color systems that administrators can choose for their websites.",
    eyebrow: "GLOBAL DESIGN SYSTEM",
  },
  "header-templates": {
    title: "Header templates",
    description: "Create responsive master headers without tying their navigation to a website.",
    eyebrow: "MASTER HEADER DESIGNS",
  },
  "footer-templates": {
    title: "Footer templates",
    description: "Manage reusable footer layouts, sections and the global copyright bar.",
    eyebrow: "MASTER FOOTER DESIGNS",
  },
};

function getDefaultConfiguration(kind: MasterTemplateKind): TemplateConfiguration {
  return Object.fromEntries(
    fieldDefinitions[kind].map((field) => [field.key, field.defaultValue]),
  );
}

function getStringSetting(configuration: TemplateConfiguration, key: string, fallback: string) {
  const value = configuration[key];
  return typeof value === "string" ? value : fallback;
}

function TemplatePreview({
  kind,
  configuration,
}: {
  kind: MasterTemplateKind;
  configuration: TemplateConfiguration;
}) {
  const textColor = getStringSetting(configuration, "textColor", "#1c302c");
  const primaryColor = getStringSetting(configuration, "primaryColor", "#157e70");

  if (kind === "theme-presets") {
    return (
      <div
        className="master-template-preview theme-preview"
        style={{
          "--theme-primary": primaryColor,
          "--theme-secondary": getStringSetting(configuration, "secondaryColor", "#11695e"),
          "--theme-accent": getStringSetting(configuration, "accentColor", "#e9f5f2"),
          "--theme-background": getStringSetting(configuration, "backgroundColor", "#ffffff"),
          "--theme-surface": getStringSetting(configuration, "surfaceColor", "#f7f9f8"),
          "--theme-text": textColor,
          "--theme-heading": getStringSetting(configuration, "headingColor", textColor),
          "--theme-link": getStringSetting(configuration, "linkColor", primaryColor),
          "--theme-button": getStringSetting(configuration, "buttonColor", primaryColor),
        } as CSSProperties}
      >
        <div className="theme-preview-heading" style={{ color: getStringSetting(configuration, "headingColor", textColor) }}>A theme for your next idea</div>
        <p style={{ color: textColor }}>A clear, considered visual system.</p>
        <div className="theme-preview-swatches">
          {["primary", "secondary", "accent", "background"].map((key) => <span key={key} className={`theme-preview-swatch-${key}`} />)}
        </div>
        <button type="button">Explore</button>
      </div>
    );
  }

  if (kind === "header-templates") {
    return <HeaderTemplatePreview configuration={configuration} />;
  }

  return <FooterTemplatePreview configuration={configuration} />;
}

function MasterTemplatesContent({ kind }: { kind: MasterTemplateKind }) {
  const details = pageDetails[kind];
  const [templates, setTemplates] = useState<MasterTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<MasterTemplate | null>(null);
  const [draft, setDraft] = useState<{
    name: string;
    description: string;
    configuration: TemplateConfiguration;
    is_active: boolean;
  } | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<MasterTemplate | null>(null);

  const loadTemplates = useCallback(async () => {
    setError(null);
    setTemplates(await getMasterTemplates(kind));
  }, [kind]);

  async function retryLoad() {
    setIsLoading(true);
    setError(null);
    try {
      setTemplates(await getMasterTemplates(kind));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load templates.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    void getMasterTemplates(kind)
      .then((result) => {
        if (active) setTemplates(result);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load templates.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [kind]);

  const activeCount = useMemo(
    () => templates.filter((template) => template.is_active).length,
    [templates],
  );

  function openEditor(template?: MasterTemplate) {
    setError(null);
    setEditingTemplate(template ?? null);
    setDraft({
      name: template?.name ?? "",
      description: template?.description ?? "",
      configuration: template?.configuration ?? getDefaultConfiguration(kind),
      is_active: template?.is_active ?? true,
    });
  }

  function closeEditor() {
    if (!isSaving) {
      setEditingTemplate(null);
      setDraft(null);
    }
  }

  async function saveTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    setIsSaving(true);
    setError(null);
    try {
      if (editingTemplate) {
        await updateMasterTemplate(kind, editingTemplate.id, {
          name: draft.name.trim(),
          description: draft.description.trim(),
          configuration: draft.configuration,
        });
      } else {
        await createMasterTemplate(kind, {
          name: draft.name.trim(),
          description: draft.description.trim(),
          configuration: draft.configuration,
          is_active: draft.is_active,
        });
      }
      await loadTemplates();
      setEditingTemplate(null);
      setDraft(null);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this template.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleActivation(template: MasterTemplate) {
    setError(null);
    try {
      await setMasterTemplateActivation(kind, template.id, !template.is_active);
      await loadTemplates();
    } catch (activationError) {
      setError(activationError instanceof Error ? activationError.message : "Could not update template status.");
    }
  }

  async function confirmDelete(template: MasterTemplate) {
    const result = await Swal.fire({
      icon: "warning",
      title: `Delete ${template.name}?`,
      text: "This master template will be permanently removed.",
      showCancelButton: true,
      confirmButtonText: "Delete template",
      cancelButtonText: "Keep template",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;

    setError(null);
    try {
      await deleteMasterTemplate(kind, template.id);
      await loadTemplates();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this template.");
    }
  }

  function updateConfiguration(key: string, value: string | boolean) {
    setDraft((current) =>
      current
        ? { ...current, configuration: { ...current.configuration, [key]: value } }
        : current,
    );
  }

  const Icon =
    kind === "theme-presets"
      ? Palette
      : kind === "header-templates"
        ? PanelTop
        : PanelBottom;

  return (
    <div className="dashboard-page master-templates-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> {details.eyebrow}</div>
          <h1>{details.title}</h1>
          <p>{details.description}</p>
        </div>
        <button className="primary-button heading-action" onClick={() => openEditor()} type="button">
          <Plus size={16} /> Add template
        </button>
      </div>

      <section className="people-summary-grid master-template-summary">
        <article className="people-summary-card">
          <span className="people-summary-icon"><Icon size={16} /></span>
          <span className="people-summary-label">Total templates</span>
          <strong>{isLoading ? "…" : templates.length}</strong>
          <small>Global master designs</small>
        </article>
        <article className="people-summary-card">
          <span className="people-summary-icon people-summary-team"><Check size={16} /></span>
          <span className="people-summary-label">Active templates</span>
          <strong>{isLoading ? "…" : activeCount}</strong>
          <small>Available for future website selection</small>
        </article>
      </section>

      {error && (
        <div className="master-template-error" role="alert">
          <span>{error}</span>
          <button className="secondary-button" onClick={() => void retryLoad()} type="button">Try again</button>
        </div>
      )}

      <section className="master-template-grid" aria-label={`${details.title} list`}>
        {isLoading ? (
          <div className="content-card master-template-empty">Loading templates…</div>
        ) : templates.length === 0 ? (
          <div className="content-card master-template-empty">
            <span className="master-template-empty-icon"><LayoutTemplate size={22} /></span>
            <h2>No templates yet</h2>
            <p>Create a reusable master design for administrators to select in a future phase.</p>
            <button className="secondary-button" onClick={() => openEditor()} type="button"><Plus size={15} /> Create first template</button>
          </div>
        ) : templates.map((template) => (
          <article className="content-card master-template-card" key={template.id}>
            <div className="master-template-card-preview">
              <TemplatePreview kind={kind} configuration={template.configuration} />
                    <div className="master-template-card-footer">
                <span className={`master-template-status${template.is_active ? " is-active" : ""}`}>
                  <i /> {template.is_active ? "Active" : "Inactive"}
                </span>
                <div className={`master-template-actions${kind === "header-templates" ? " master-header-template-actions" : ""}`}>
                  <button className="icon-button" aria-label={`Preview ${template.name}`} onClick={() => setPreviewTemplate(template)} title="Preview" type="button"><Eye size={16} /></button>
                  <button className="icon-button master-template-edit" aria-label={`Edit ${template.name}`} onClick={() => openEditor(template)} title="Edit" type="button"><Pencil size={15} /></button>
                  <button className="icon-button" aria-label={`${template.is_active ? "Deactivate" : "Activate"} ${template.name}`} onClick={() => void toggleActivation(template)} title={template.is_active ? "Deactivate" : "Activate"} type="button"><Power size={15} /></button>
                  <button className="icon-button master-template-delete" aria-label={`Delete ${template.name}`} disabled={template.is_default} onClick={() => void confirmDelete(template)} title={template.is_default ? "The default template cannot be deleted" : "Delete"} type="button"><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
            
          </article>
        ))}
      </section>

      {draft && (
        <div className="website-modal-backdrop master-template-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeEditor();
        }}>
          <section aria-labelledby="master-template-editor-title" aria-modal="true" className="website-modal master-template-modal" role="dialog">
            <div className="website-modal-header">
              <div>
                <span className="card-kicker">{editingTemplate ? "EDIT MASTER DESIGN" : "NEW MASTER DESIGN"}</span>
                <h2 id="master-template-editor-title">{editingTemplate ? "Edit template" : "Create template"}</h2>
                <p>These global settings are not connected to individual websites.</p>
              </div>
              <button aria-label="Close editor" className="icon-button website-modal-close" onClick={closeEditor} type="button"><X size={18} /></button>
            </div>
            <form className="website-form master-template-form" onSubmit={(event) => void saveTemplate(event)}>
              <label>
                Template name
                <input maxLength={120} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required value={draft.name} />
              </label>
              <label>
                Description
                <textarea maxLength={1000} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3} value={draft.description} />
              </label>
              {!editingTemplate && (
                <label className="master-template-toggle-field">
                  <input checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} type="checkbox" />
                  Available for future website selection
                </label>
              )}
              <div className="master-template-settings">
                <span className="card-kicker">LAYOUT &amp; APPEARANCE</span>
                <div className="master-template-fields">
                  {fieldDefinitions[kind].map((field) => (
                    <label className={field.type === "toggle" ? "master-template-toggle-field" : ""} key={field.key}>
                      {field.type === "toggle" ? (
                        <>
                          <input checked={draft.configuration[field.key] === true} onChange={(event) => updateConfiguration(field.key, event.target.checked)} type="checkbox" />
                          {field.label}
                        </>
                      ) : field.type === "color" ? (
                        <>
                          {field.label}
                          <span className="master-template-color-control">
                            <input
                              aria-label={field.label}
                              onChange={(event) => updateConfiguration(field.key, event.target.value)}
                              type="color"
                              value={typeof draft.configuration[field.key] === "string" ? draft.configuration[field.key] as string : String(field.defaultValue)}
                            />
                            <span>{draft.configuration[field.key] || field.defaultValue}</span>
                          </span>
                        </>
                      ) : field.type === "select" ? (
                        <>
                          {field.label}
                          <select onChange={(event) => updateConfiguration(field.key, event.target.value)} value={String(draft.configuration[field.key] ?? field.defaultValue)}>
                            {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                          </select>
                        </>
                      ) : (
                        <>
                          {field.label}
                          <input maxLength={500} onChange={(event) => updateConfiguration(field.key, event.target.value)} value={String(draft.configuration[field.key] ?? field.defaultValue)} />
                        </>
                      )}
                    </label>
                  ))}
                </div>
              </div>
              {error && <p className="master-template-form-error" role="alert">{error}</p>}
              <div className="master-template-editor-preview">
                <span className="card-kicker">LIVE PREVIEW</span>
                <TemplatePreview kind={kind} configuration={draft.configuration} />
              </div>
              <div className="website-form-actions">
                <button className="secondary-button" onClick={closeEditor} type="button">Cancel</button>
                <button className="primary-button" disabled={isSaving || !draft.name.trim()} type="submit">{isSaving ? "Saving…" : editingTemplate ? "Save changes" : "Create template"}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {previewTemplate && (
        <div className="website-modal-backdrop master-template-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPreviewTemplate(null);
        }}>
          <section aria-labelledby="master-template-preview-title" aria-modal="true" className="website-modal master-template-preview-modal" role="dialog">
            <div className="website-modal-header">
              <div>
                <span className="card-kicker">MASTER TEMPLATE PREVIEW</span>
                <h2 id="master-template-preview-title">{previewTemplate.name}</h2>
                <p>{previewTemplate.description || "No description provided."}</p>
              </div>
              <button aria-label="Close preview" className="icon-button website-modal-close" onClick={() => setPreviewTemplate(null)} type="button"><X size={18} /></button>
            </div>
            <TemplatePreview kind={kind} configuration={previewTemplate.configuration} />
            <div className="website-form-actions">
              <button className="secondary-button" onClick={() => setPreviewTemplate(null)} type="button">Close preview</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function MasterTemplatesPage({ kind }: { kind: MasterTemplateKind }) {
  return (
    <AuthGuard allowedRoles={["owner"]}>
      <DashboardShell><MasterTemplatesContent kind={kind} /></DashboardShell>
    </AuthGuard>
  );
}
