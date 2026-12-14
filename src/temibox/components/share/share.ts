// src/temibox/components/share/share.ts
//
// Share buttons (see share.css for the markup).
//
// - Links with data-share="facebook | x | linkedin | whatsapp | email" and
//   no href (or href="#"): the share URL is built from the URL and the title
//   of the page, or from data-share-url / data-share-title on .tmb-share.
//   Links with an href (built on the server) are left as they are.
// - [data-share-copy]: copies the URL in the clipboard; the message
//   (data-share-copied, default "Link copied") goes in [data-share-status].
// - [data-share-native]: native share sheet (navigator.share, mobiles);
//   shown only where it is supported.
//
// A single listener on the document: works for content injected by htmx.
import './share.css';

const BUILDERS: Record<string, (url: string, title: string) => string> = {
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}`,
  x: (url, title) => `https://x.com/intent/post?url=${url}&text=${title}`,
  linkedin: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
  whatsapp: (url, title) => `https://wa.me/?text=${title}%20${url}`,
  email: (url, title) => `mailto:?subject=${title}&body=${url}`,
};

function target(share: HTMLElement): { url: string; title: string } {
  return {
    url: share.dataset.shareUrl || window.location.href,
    title: share.dataset.shareTitle || document.title,
  };
}

function init(root: ParentNode = document): void {
  for (const share of root.querySelectorAll<HTMLElement>('.tmb-share:not([data-share-ready])')) {
    const { url, title } = target(share);
    for (const link of share.querySelectorAll<HTMLAnchorElement>('a[data-share]')) {
      const build = BUILDERS[link.dataset.share ?? ''];
      const href = link.getAttribute('href');
      if (!build || (href && href !== '#')) continue;
      link.href = build(encodeURIComponent(url), encodeURIComponent(title));
      if (link.dataset.share !== 'email') {
        link.target = '_blank';
        link.rel = 'noopener';
      }
    }
    if (typeof navigator.share === 'function') share.dataset.shareNativeReady = '';
    share.dataset.shareReady = '';
  }
}

async function copy(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Refused (permissions): fallback below.
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  textarea.remove();
  if (!ok) throw new Error('execCommand(copy) failed');
}

document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-share-copy], [data-share-native]');
  const share = button?.closest<HTMLElement>('.tmb-share');
  if (!button || !share) return;
  const { url, title } = target(share);

  if (button.hasAttribute('data-share-native')) {
    try {
      await navigator.share({ url, title });
    } catch {
      // Cancelled by the visitor.
    }
    return;
  }

  const status = share.querySelector<HTMLElement>('[data-share-status]');
  try {
    await copy(url);
    if (status) {
      status.textContent = share.dataset.shareCopied || 'Link copied';
      window.setTimeout(() => (status.textContent = ''), 3000);
    }
  } catch (err) {
    console.error('[Temibox] share: copy failed', err);
  }
});

init();
document.addEventListener('DOMContentLoaded', () => init());
document.addEventListener('htmx:afterSettle', (event) => init(event.target as ParentNode));
