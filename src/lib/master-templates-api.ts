export type MasterTemplateKind =
  | "theme-presets"
  | "header-templates"
  | "footer-templates";

export type MasterTemplate = {
  id: number;
  name: string;
  description: string | null;
  configuration: Record<string, string | boolean>;
  is_active: boolean;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

type TemplateCollection = {
  themes?: unknown;
  templates?: unknown;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : `The request failed (${response.status}).`;
    throw new Error(message);
  }

  return payload as T;
}

function isMasterTemplate(value: unknown): value is MasterTemplate {
  if (!value || typeof value !== "object") return false;
  const template = value as Record<string, unknown>;
  return (
    typeof template.id === "number" &&
    typeof template.name === "string" &&
    (typeof template.description === "string" || template.description === null) &&
    typeof template.configuration === "object" &&
    template.configuration !== null &&
    !Array.isArray(template.configuration) &&
    typeof template.is_active === "boolean" &&
    typeof template.is_default === "boolean" &&
    typeof template.created_at === "string" &&
    typeof template.updated_at === "string"
  );
}

export async function getMasterTemplates(kind: MasterTemplateKind) {
  const payload = await request<TemplateCollection>(
    `system-owner/${kind}`,
  );
  const list = kind === "theme-presets" ? payload.themes : payload.templates;
  if (!Array.isArray(list) || !list.every(isMasterTemplate)) {
    throw new Error("The template API returned an invalid collection.");
  }
  return list;
}

export function createMasterTemplate(
  kind: MasterTemplateKind,
  input: Pick<MasterTemplate, "name" | "description" | "configuration" | "is_active">,
) {
  return request<{ template: MasterTemplate }>(`system-owner/${kind}`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateMasterTemplate(
  kind: MasterTemplateKind,
  id: number,
  input: Pick<MasterTemplate, "name" | "description" | "configuration">,
) {
  return request<{ template: MasterTemplate }>(
    `system-owner/${kind}/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    },
  );
}

export function setMasterTemplateActivation(
  kind: MasterTemplateKind,
  id: number,
  isActive: boolean,
) {
  return request<{ template: MasterTemplate }>(
    `system-owner/${kind}/${id}/activation`,
    {
      method: "PATCH",
      body: JSON.stringify({ is_active: isActive }),
    },
  );
}

export function deleteMasterTemplate(kind: MasterTemplateKind, id: number) {
  return request<{ message: string }>(`system-owner/${kind}/${id}`, {
    method: "DELETE",
  });
}
