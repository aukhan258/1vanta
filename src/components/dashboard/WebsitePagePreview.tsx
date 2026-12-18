import { WebsitePageBuilderElements } from "@/components/public/WebsitePageSections";
import {
  parseWebsitePageBuilderCustomCode,
  parseWebsitePageBuilderElements,
  parseWebsitePageBuilderShowTitle,
} from "@/lib/website-page-content";

export default function WebsitePagePreview({
  websiteName,
  title,
  content,
}: {
  websiteName: string;
  title: string;
  content: string;
}) {
  const elements = parseWebsitePageBuilderElements(content);
  const customCode = parseWebsitePageBuilderCustomCode(content);
  const hasCustomCode = Boolean(customCode.html || customCode.css || customCode.javascript);

  return (
    <article className="website-page-preview-canvas">
      <span className="public-website-brand">{websiteName}</span>
      {parseWebsitePageBuilderShowTitle(content) && (
        <h2>{title || "Untitled page"}</h2>
      )}
      {elements.length > 0 || hasCustomCode ? (
        <WebsitePageBuilderElements customCode={customCode} elements={elements} />
      ) : (
        <p className="website-page-preview-placeholder">
          This page is blank. Add an element to begin building it.
        </p>
      )}
    </article>
  );
}
