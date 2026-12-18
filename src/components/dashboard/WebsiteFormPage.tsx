"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Globe, Mail } from "lucide-react";
import {
  createWebsite,
  getWebsiteById,
  getWebsiteDesign,
  getWebsites,
  updateWebsite,
  updateWebsiteDesign,
  type Website,
  type WebsiteDesign,
} from "@/lib/auth-api";
import { useAppSelector } from "@/store/hooks";

const websiteCategories = ["Business", "Portfolio", "Blog", "E-commerce", "Other"];

type ContactDetails = {
  contactEmail: string;
  contactWhatsApp: string;
  contactPhone: string;
  contactAddress: string;
};

type WebsiteFormPageProps =
  | { mode: "create" }
  | { mode: "edit"; websiteId: string };

function getTemporaryWebsiteBaseHost(host: string) {
  const parsedHost = new URL(`http://${host}`);
  const hostname = parsedHost.hostname.replace(/^\[|\]$/g, "");
  const isIpAddress =
    /^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.includes(":");

  if (!isIpAddress) return host;

  return `localhost${parsedHost.port ? `:${parsedHost.port}` : ""}`;
}

function contactValue(design: WebsiteDesign, key: keyof ContactDetails) {
  const override = design.footer_overrides[key];
  if (override !== undefined) return typeof override === "string" ? override : "";
  const configurationValue = design.footer?.configuration[key];
  return typeof configurationValue === "string" ? configurationValue : "";
}

async function saveContactDetails(websiteId: string, contacts: ContactDetails) {
  const { design } = await getWebsiteDesign(websiteId);
  await updateWebsiteDesign(websiteId, {
    theme_preset_id: design.theme_preset_id,
    header_template_id: design.header_template_id,
    footer_template_id: design.footer_template_id,
    color_overrides: design.color_overrides,
    header_overrides: design.header_overrides,
    footer_overrides: {
      ...design.footer_overrides,
      contactSection: true,
      contactEmail: contacts.contactEmail || null,
      contactWhatsApp: contacts.contactWhatsApp || null,
      contactPhone: contacts.contactPhone || null,
      contactAddress: contacts.contactAddress || null,
    },
    header_menu: design.header_menu.map(({ page_id, label }) => ({ page_id, label })),
    footer_menu: design.footer_menu.map(({ page_id, label }) => ({ page_id, label })),
    single_post_template: design.single_post_template,
  });
}

function asMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function WebsiteFormPage(props: WebsiteFormPageProps) {
  const router = useRouter();
  const isAdmin = useAppSelector(
    (state) => state.users.currentUser?.role.name === "admin",
  );
  const isEdit = props.mode === "edit";
  const websiteId = isEdit ? props.websiteId : null;
  const [website, setWebsite] = useState<Website | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactWhatsApp, setContactWhatsApp] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAddress, setContactAddress] = useState("");
  const [tempNumber] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const [tempBaseHost] = useState(() =>
    typeof window === "undefined" ? "" : window.location.host,
  );
  const [isLoading, setIsLoading] = useState(props.mode === "edit");
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const nameSlug =
    name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) ||
    "website";
  const temporaryDomain = `1vanto-${nameSlug}-${tempNumber}`;
  let temporaryWebsiteBaseHost = tempBaseHost;
  try {
    temporaryWebsiteBaseHost = getTemporaryWebsiteBaseHost(tempBaseHost);
  } catch {
    temporaryWebsiteBaseHost = tempBaseHost;
  }
  const temporaryProtocol = temporaryWebsiteBaseHost.includes("localhost") ? "http" : "https";
  const temporaryUrl = temporaryWebsiteBaseHost
    ? `${temporaryProtocol}://${temporaryDomain}.${temporaryWebsiteBaseHost}`
    : "";

  useEffect(() => {
    if (!isEdit || !websiteId) return;

    let active = true;
    Promise.all([getWebsiteById(websiteId), getWebsiteDesign(websiteId)])
      .then(([loadedWebsite, { design }]) => {
        if (!active) return;
        setWebsite(loadedWebsite);
        setName(loadedWebsite.name);
        setCategory(loadedWebsite.category ?? "");
        setDescription(loadedWebsite.description ?? "");
        setContactEmail(contactValue(design, "contactEmail"));
        setContactWhatsApp(contactValue(design, "contactWhatsApp"));
        setContactPhone(contactValue(design, "contactPhone"));
        setContactAddress(contactValue(design, "contactAddress"));
      })
      .catch((loadError: unknown) => {
        if (active) {
          setFormError(asMessage(loadError, "Could not load website details."));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isEdit, websiteId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError("Enter a website name.");
      return;
    }
    if (!category) {
      setFormError("Choose a website category.");
      return;
    }

    let websiteUrl = website?.url ?? "";
    if (!isEdit) {
      try {
        if (!temporaryUrl) {
          throw new Error("Could not determine the temporary website domain.");
        }
        websiteUrl = new URL(temporaryUrl).toString();
      } catch (validationError) {
        setFormError(asMessage(validationError, "Could not create a temporary website domain."));
        return;
      }
    }

    setIsSaving(true);
    const contacts = {
      contactEmail: contactEmail.trim(),
      contactWhatsApp: contactWhatsApp.trim(),
      contactPhone: contactPhone.trim(),
      contactAddress: contactAddress.trim(),
    };

    try {
      if (isEdit && websiteId) {
        await updateWebsite(websiteId, {
          name: name.trim(),
          url: websiteUrl,
          category,
          description: description.trim(),
        });
        try {
          await saveContactDetails(websiteId, contacts);
        } catch (contactSaveError) {
          throw new Error(
            `Website details were saved, but site contact information could not be updated: ${asMessage(
              contactSaveError,
              "Please try again in Design > Footer content.",
            )}`,
          );
        }
        router.replace(`/websites/${encodeURIComponent(websiteId)}`);
        return;
      }

      await createWebsite({
        name: name.trim(),
        url: websiteUrl,
        category,
        ...(description.trim() ? { description: description.trim() } : {}),
      });

      if (Object.values(contacts).some(Boolean)) {
        let loadedWebsites: Website[];
        try {
          loadedWebsites = await getWebsites();
        } catch (refreshError) {
          throw new Error(
            `Website created, but the list could not be refreshed: ${asMessage(
              refreshError,
              "Please try again.",
            )}`,
          );
        }
        const createdWebsite = loadedWebsites.find(
          (item) =>
            item.name === name.trim() &&
            item.url.replace(/\/+$/, "") === websiteUrl.replace(/\/+$/, ""),
        );
        if (!createdWebsite) {
          throw new Error(
            "Website created, but its contact details could not be saved. Set them in Design > Footer content.",
          );
        }
        try {
          await saveContactDetails(createdWebsite.id, contacts);
        } catch (contactSaveError) {
          throw new Error(
            `Website created, but its contact details could not be saved: ${asMessage(
              contactSaveError,
              "Please try again in Design > Footer content.",
            )}`,
          );
        }
      }
      router.replace("/websites");
    } catch (saveError: unknown) {
      setFormError(
        asMessage(
          saveError,
          isEdit
            ? "Could not update the website. Please try again."
            : "Could not add the website. Please try again.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (!isAdmin) {
    return (
      <div className="dashboard-page website-form-page">
        <section className="content-card website-state" role="alert">
          You do not have permission to manage websites.
        </section>
      </div>
    );
  }

  const formTitle = isEdit ? "Edit website" : "Add a website";

  return (
    <div className="dashboard-page website-form-page">
      <Link
        className="website-form-back-link"
        href={
          isEdit && websiteId
            ? `/websites/${encodeURIComponent(websiteId)}`
            : "/websites"
        }
      >
        <ArrowLeft aria-hidden="true" size={15} />
        {isEdit ? "Back to website" : "Back to websites"}
      </Link>
      <div className="page-heading-row">
        <div className="website-form-title-wrap">
          <span className="website-form-title-icon" aria-hidden="true">
            <Globe size={22} />
          </span>
          <div>
            <div className="eyebrow page-eyebrow">
              <span className="eyebrow-dot" /> {isEdit ? "WEBSITE SETTINGS" : "NEW WEBSITE"}
            </div>
            <h1>{formTitle}</h1>
            <p>
              {isEdit
                ? "Update your website details and site-wide contact information."
                : "Add a name, category, and optional description to tailor the starter pages."}
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <section className="content-card website-state" role="status">Loading website details...</section>
      ) : formError && isEdit && !website ? (
        <section className="content-card website-state" role="alert">{formError}</section>
      ) : (
        <section className="content-card website-form-card">
          <form className="website-form" onSubmit={handleSubmit}>
            <section className="website-form-section">
              <header className="website-form-section-heading">
                <span className="website-form-section-icon" aria-hidden="true">
                  <Globe size={17} />
                </span>
                <span>
                  <strong>Website details</strong>
                  <small>Choose a name and category for your site.</small>
                </span>
              </header>
              <div className="website-form-fields">
                <label>
                  Website name
                  <input
                    autoComplete="organization"
                    autoFocus
                    maxLength={120}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Company website"
                    required
                    value={name}
                  />
                  {isEdit && website ? (
                    <small className="website-temporary-domain">
                      Website URL: <a href={website.url} rel="noreferrer" target="_blank">{website.url}</a>
                    </small>
                  ) : name.trim() && temporaryUrl ? (
                    <small className="website-temporary-domain">
                      Temporary domain:{" "}
                      <a href={temporaryUrl} rel="noreferrer" target="_blank">
                        {temporaryDomain}.{temporaryWebsiteBaseHost}
                      </a>
                    </small>
                  ) : null}
                </label>

                <label>
                  Website category
                  <select
                    id="website-category"
                    name="category"
                    onChange={(event) => setCategory(event.target.value)}
                    required
                    value={category}
                  >
                    <option disabled value="">Select a category</option>
                    {websiteCategories.map((websiteCategory) => (
                      <option key={websiteCategory} value={websiteCategory}>
                        {websiteCategory}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="website-form-field-wide">
                  Website description
                  <textarea
                    maxLength={1000}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="What does this website offer? This helps tailor the starter pages."
                    rows={3}
                    value={description}
                  />
                </label>
              </div>
            </section>

            <section className="website-contact-fields" aria-label="Site contact information">
              <div className="website-contact-fields-heading">
                <span className="website-form-section-icon" aria-hidden="true">
                  <Mail size={17} />
                </span>
                <span>
                  <strong>Site contact information</strong>
                  <small>These details appear in the footer across your website.</small>
                </span>
              </div>
              <label>
                Contact email
                <input
                  autoComplete="email"
                  onChange={(event) => setContactEmail(event.target.value)}
                  placeholder="hello@example.com"
                  type="email"
                  value={contactEmail}
                />
              </label>
              <label>
                WhatsApp
                <input
                  autoComplete="tel"
                  onChange={(event) => setContactWhatsApp(event.target.value)}
                  placeholder="+1 555 0100"
                  type="tel"
                  value={contactWhatsApp}
                />
              </label>
              <label>
                Contact phone
                <input
                  autoComplete="tel"
                  onChange={(event) => setContactPhone(event.target.value)}
                  placeholder="+1 555 0100"
                  type="tel"
                  value={contactPhone}
                />
              </label>
              <label className="website-contact-address">
                Contact address
                <textarea
                  autoComplete="street-address"
                  maxLength={300}
                  onChange={(event) => setContactAddress(event.target.value)}
                  placeholder="Business address"
                  value={contactAddress}
                />
              </label>
            </section>

            {formError && <p className="website-form-error" role="alert">{formError}</p>}
            <div className="website-form-actions">
              <Link
                className="secondary-button"
                href={isEdit && websiteId ? `/websites/${encodeURIComponent(websiteId)}` : "/websites"}
              >
                Cancel
              </Link>
              <button className="primary-button" disabled={isSaving} type="submit">
                {isSaving
                  ? isEdit
                    ? "Saving changes..."
                    : "Creating website..."
                  : isEdit
                    ? "Save changes"
                    : "Create website"}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
