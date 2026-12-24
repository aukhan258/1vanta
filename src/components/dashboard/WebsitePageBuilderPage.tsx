"use client";

import { useState, type CSSProperties } from "react";
import {
  Code2,
  Copy,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Link2,
  List,
  Monitor,
  Plus,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Type,
} from "lucide-react";

type BuilderTab = "library" | "elements" | "structure";
type InspectorMode = "settings" | "code";
type InspectorTab = "content" | "style" | "advanced";
type CanvasViewport = "desktop" | "tablet" | "mobile";

const elementOptions = [
  { label: "Heading", icon: Type },
  { label: "Text", icon: List },
  { label: "Image", icon: ImageIcon },
  { label: "Button", icon: Link2 },
  { label: "Container", icon: Square },
  { label: "Columns", icon: Layers },
];

const builderTabs: Array<{ id: BuilderTab; label: string; icon: typeof LayoutTemplate }> = [
  { id: "library", label: "Library", icon: LayoutTemplate },
  { id: "elements", label: "Elements", icon: Plus },
  { id: "structure", label: "Structure", icon: Layers },
];

const inspectorTabs: Array<{ id: InspectorTab; label: string }> = [
  { id: "content", label: "Content" },
  { id: "style", label: "Style" },
  { id: "advanced", label: "Advanced" },
];

export default function WebsitePageBuilderPage({
  websiteId,
  pageId,
}: {
  websiteId: string;
  pageId: string;
}) {
  const [activeTab, setActiveTab] = useState<BuilderTab>("library");
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>("settings");
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("content");
  const [canvasViewport, setCanvasViewport] = useState<CanvasViewport>("desktop");
  const [sections, setSections] = useState<number[]>([]);
  const [nextSectionId, setNextSectionId] = useState(1);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);

  const viewportWidths: Record<CanvasViewport, string> = {
    desktop: "calc(100% - 28px)",
    tablet: "768px",
    mobile: "390px",
  };

  function addSection() {
    const sectionId = nextSectionId;
    setNextSectionId(sectionId + 1);
    setSections((current) => [...current, sectionId]);
    setSelectedSectionId(sectionId);
  }

  function deleteSelectedSection() {
    if (selectedSectionId === null) return;
    setSections((current) => current.filter((sectionId) => sectionId !== selectedSectionId));
    setSelectedSectionId(null);
  }

  return (
    <div
      className="dashboard-page website-page-builder"
      data-page-id={pageId}
      data-website-id={websiteId}
    >
      <div className="website-builder-workspace">
        <aside aria-label="Page builder tools" className="website-builder-tools">
          <div aria-label="Builder panels" className="website-builder-tabs" role="tablist">
            {builderTabs.map(({ id, label, icon: Icon }) => (
              <button
                aria-selected={activeTab === id}
                className={activeTab === id ? "is-active" : ""}
                key={id}
                onClick={() => setActiveTab(id)}
                role="tab"
                type="button"
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          {activeTab === "library" ? (
            <section aria-label="Section library" className="website-builder-tool-panel">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">SECTION LIBRARY</span>
                <p>No saved sections yet.</p>
              </div>
            </section>
          ) : activeTab === "elements" ? (
            <section aria-label="Elements" className="website-builder-tool-panel">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">ELEMENTS</span>
                <p>Element tools will be added as you build.</p>
              </div>
              <div className="website-builder-widget-grid">
                {elementOptions.map(({ label, icon: Icon }) => (
                  <button className="website-builder-widget" disabled key={label} type="button">
                    <Icon size={19} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section aria-label="Page structure" className="website-builder-tool-panel">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">PAGE STRUCTURE</span>
                <p>Your sections will appear here.</p>
              </div>
              {sections.length === 0 ? (
                <p className="website-builder-empty-layers">This page is empty.</p>
              ) : (
                <div className="website-builder-blank-structure-list">
                  {sections.map((sectionId, index) => (
                    <button
                      aria-pressed={selectedSectionId === sectionId}
                      className={`website-builder-blank-structure-item${selectedSectionId === sectionId ? " is-selected" : ""}`}
                      key={sectionId}
                      onClick={() => setSelectedSectionId(sectionId)}
                      type="button"
                    >
                      <Layers size={13} />
                      <span>Section {index + 1}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
        </aside>

        <section aria-label="Page canvas" className="website-builder-canvas-area">
          <div className="website-builder-canvas-toolbar">
            <span><span className="website-builder-canvas-dot" /> CANVAS</span>
            <div aria-label="Preview device" className="website-builder-viewport-switcher" role="group">
              {([
                { mode: "desktop", label: "Desktop", icon: Monitor },
                { mode: "tablet", label: "Tablet", icon: Tablet },
                { mode: "mobile", label: "Mobile", icon: Smartphone },
              ] as const).map(({ mode, label, icon: Icon }) => (
                <button
                  aria-label={`${label} preview`}
                  aria-pressed={canvasViewport === mode}
                  className={canvasViewport === mode ? "is-active" : ""}
                  key={mode}
                  onClick={() => setCanvasViewport(mode)}
                  type="button"
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <span>{sections.length} {sections.length === 1 ? "element" : "elements"}</span>
          </div>

          <article
            className="website-builder-canvas"
            data-builder-viewport={canvasViewport}
            style={{ width: viewportWidths[canvasViewport] } as CSSProperties}
          >
            <div aria-hidden="true" className="website-builder-alignment-guides">
              <span className="website-builder-guide-vertical" />
              <span className="website-builder-guide-horizontal" />
            </div>
            {sections.length === 0 ? (
              <div className="website-builder-empty-canvas">
                <span><Plus size={20} /></span>
                <h3>Your page is blank</h3>
                <p>Choose a section from the library to start building.</p>
                <div className="website-builder-add-section-controls is-empty">
                  <button className="website-builder-add-section" onClick={addSection} type="button">
                    <Plus size={15} /> Add your first section
                  </button>
                </div>
              </div>
            ) : (
              <div className="website-builder-blank-sections">
                {sections.map((sectionId, index) => (
                  <button
                    aria-pressed={selectedSectionId === sectionId}
                    className={`website-builder-blank-section${selectedSectionId === sectionId ? " is-selected" : ""}`}
                    key={sectionId}
                    onClick={() => setSelectedSectionId(sectionId)}
                    type="button"
                  >
                    <span>Section {index + 1}</span>
                    <small>Blank section</small>
                  </button>
                ))}
                <div className="website-builder-add-section-controls">
                  <button className="website-builder-add-section" onClick={addSection} type="button">
                    <Plus size={15} /> Add section
                  </button>
                </div>
              </div>
            )}
          </article>
        </section>

        <aside aria-label="Element settings" className="website-builder-inspector">
          <div aria-label="Inspector panel" className="website-builder-inspector-mode" role="tablist">
            <button
              aria-selected={inspectorMode === "settings"}
              className={inspectorMode === "settings" ? "is-active" : ""}
              onClick={() => setInspectorMode("settings")}
              role="tab"
              type="button"
            >
              Settings
            </button>
            <button
              aria-selected={inspectorMode === "code"}
              className={inspectorMode === "code" ? "is-active" : ""}
              onClick={() => setInspectorMode("code")}
              role="tab"
              type="button"
            >
              <Code2 size={13} /> Code
            </button>
          </div>
          {inspectorMode === "settings" ? (
            <div className="website-builder-section-settings">
              <header>
                <span className="card-kicker">ELEMENT SETTINGS</span>
                <span className="website-builder-blank-inspector-actions">
                  <button aria-label="Duplicate container" className="website-builder-duplicate-element" disabled type="button"><Copy size={15} /></button>
                  <button
                    aria-label="Delete selected section"
                    className="website-builder-remove-section"
                    disabled={selectedSectionId === null}
                    onClick={deleteSelectedSection}
                    type="button"
                  >
                    <Trash2 size={14} />
                  </button>
                </span>
              </header>
              <h2>{selectedSectionId === null ? "Container" : `Section ${sections.indexOf(selectedSectionId) + 1}`}</h2>
              <div aria-label="Element settings" className="website-builder-inspector-tabs" role="tablist">
                {inspectorTabs.map(({ id, label }) => (
                  <button
                    aria-selected={inspectorTab === id}
                    className={inspectorTab === id ? "is-active" : ""}
                    key={id}
                    onClick={() => setInspectorTab(id)}
                    role="tab"
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              {inspectorTab === "content" ? (
                <>
                  <p className="website-builder-blank-inspector-note">
                    Add a section to begin editing its content and layout.
                  </p>
                  <label className="website-builder-code-field">
                    Direction
                    <select disabled value="vertical">
                      <option value="vertical">Vertical</option>
                      <option value="horizontal">Horizontal</option>
                    </select>
                  </label>
                </>
              ) : (
                <p className="website-builder-inspector-empty">
                  {inspectorTab === "style"
                    ? "Style controls will appear when you add an element."
                    : "Advanced controls will appear when you add an element."}
                </p>
              )}
            </div>
          ) : (
            <section className="website-builder-tool-panel">
              <div className="website-builder-tool-heading">
                <span className="card-kicker">ELEMENT CODE</span>
                <p>Select an element to view its code.</p>
              </div>
              <p className="website-builder-inspector-empty">No element selected.</p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
