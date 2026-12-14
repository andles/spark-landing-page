import { MessageCircle } from "lucide-react";
import { TEXT_SPARKI_SIGNUP_ENABLED } from "./ctaLinks";

interface TextSparkiLinkProps {
  /** `textSparkiUrl` from useCtaLinks, so the page's attribution carries over. */
  href: string;
  className?: string;
}

/**
 * "Text Sparki to get started": sign up over text instead of the web form. On a
 * phone the app page opens Messages with the first text typed in; on a computer
 * it shows a QR code. Renders nothing until VITE_TEXT_SPARKI_SIGNUP=true.
 */
export default function TextSparkiLink({ href, className = "" }: TextSparkiLinkProps) {
  if (!TEXT_SPARKI_SIGNUP_ENABLED) return null;
  return (
    <p className={`text-sm text-[#b8bfcc] ${className}`}>
      Rather text than fill in a form?{" "}
      <a
        href={href}
        className="font-semibold text-cyan-300 underline-offset-4 hover:underline"
      >
        <MessageCircle aria-hidden="true" className="mr-1 inline h-4 w-4 align-[-3px]" />
        Text Sparki to get started.
      </a>
    </p>
  );
}
