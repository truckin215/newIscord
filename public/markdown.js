'use strict';

/**
 * Small, safe chat-markdown renderer.
 * Everything the user typed is HTML-escaped first; only the markup built here is trusted.
 * Supports: ```code blocks```, `inline code`, **bold**, *italic*, _italic_, __underline__,
 * ~~strike~~, ||spoilers||, > quotes, links, @mentions and :emoji: shortcodes.
 */
(function () {
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

  const EMOJI = {
    smile: '😄', grin: '😁', joy: '😂', rofl: '🤣', wink: '😉', blush: '😊', heart_eyes: '😍',
    thinking: '🤔', neutral: '😐', sob: '😭', cry: '😢', angry: '😠', sunglasses: '😎', eyes: '👀',
    thumbsup: '👍', '+1': '👍', thumbsdown: '👎', '-1': '👎', clap: '👏', wave: '👋', pray: '🙏',
    muscle: '💪', ok_hand: '👌', heart: '❤️', fire: '🔥', sparkles: '✨', tada: '🎉', star: '⭐',
    rocket: '🚀', check: '✅', x: '❌', warning: '⚠️', '100': '💯', skull: '💀', poop: '💩',
    coffee: '☕', pizza: '🍕', cat: '🐱', dog: '🐶', party: '🥳', shrug: '🤷', zzz: '💤',
  };

  const URL_RE = /\bhttps?:\/\/[^\s<>"']+[^\s<>"'.,:;!?)\]}]/g;
  const IMAGE_RE = /\.(png|jpe?g|gif|webp|avif)(\?[^\s]*)?$/i;

  function render(text, opts = {}) {
    const slots = [];
    const stash = (html) => `\u0000${slots.push(html) - 1}\u0000`;
    let s = String(text).replace(/\u0000/g, '');

    // Code first, so nothing inside it is formatted.
    s = s.replace(/```(?:[\w+-]*\n)?([\s\S]*?)```/g, (_, code) =>
      stash(`<pre class="md-pre"><code>${escapeHtml(code.replace(/^\n+|\n+$/g, ''))}</code></pre>`)
    );
    s = s.replace(/`([^`\n]+)`/g, (_, code) => stash(`<code class="md-code">${escapeHtml(code)}</code>`));

    // Links, before escaping so the URL stays intact.
    s = s.replace(URL_RE, (url) =>
      stash(`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(url)}</a>`)
    );

    s = escapeHtml(s);

    s = s.replace(/(^|[^\w@])@([A-Za-z0-9_.]{2,32})/g, (m, pre, name) => {
      const user = opts.findUser ? opts.findUser(name) : null;
      if (!user) return m;
      const self = opts.meId && user.id === opts.meId ? ' self' : '';
      return pre + stash(`<span class="md-mention${self}" data-user-id="${escapeHtml(user.id)}">@${escapeHtml(user.username)}</span>`);
    });

    s = s
      .replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
      .replace(/__([^_]+?)__/g, '<u>$1</u>')
      .replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>')
      .replace(/(^|[^_\w])_([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>')
      .replace(/~~([^~]+?)~~/g, '<s>$1</s>')
      .replace(/\|\|([^|]+?)\|\|/g, '<span class="md-spoiler" tabindex="0">$1</span>');

    s = s.replace(/:([a-z0-9_+-]{1,32}):/g, (m, name) => EMOJI[name] || m);

    // Block quotes: lines starting with "> ".
    s = s
      .split('\n')
      .map((line) => (line.startsWith('&gt; ') ? `<span class="md-quote">${line.slice(5)}</span>` : line))
      .join('\n')
      .replace(/(<span class="md-quote">[^\n]*<\/span>)\n/g, '$1')
      .replace(/\n/g, '<br>');

    // Restore stashed fragments (may be nested in one pass, so repeat).
    for (let i = 0; i < 3 && s.includes('\u0000'); i++) {
      s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => slots[Number(n)] ?? '');
    }
    return s;
  }

  function imageUrls(text) {
    const withoutCode = String(text).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
    return (withoutCode.match(URL_RE) || []).filter((u) => IMAGE_RE.test(u)).slice(0, 4);
  }

  function mentions(text, username) {
    const re = new RegExp(`(^|[^\\w@])@${username.replace(/\./g, '\\.')}(?![A-Za-z0-9_.])`, 'i');
    return re.test(String(text).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, ''));
  }

  window.Markdown = { render, escapeHtml, imageUrls, mentions, EMOJI };
})();
