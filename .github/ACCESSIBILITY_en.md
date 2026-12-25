# Accessibility Statement

[繁體中文](/.github/ACCESSIBILITY.md) | **English** | [日本語](/.github/ACCESSIBILITY_ja.md) | [한국어](/.github/ACCESSIBILITY_ko.md)

We want everyone to be able to use the [project site](https://scorpio-meow.github.io/Threads-skill/), whatever device, input method or assistive technology they use. The site uses WCAG 2.2 AA as its reference standard.

This statement covers only the project site (`docs/`). SKILL.md, the READMEs and the other documents are plain Markdown, so their accessibility depends on GitHub or the AI tool showing them.

## What's supported

- **Keyboard**
  - Every interactive element works with the keyboard. The first Tab stop is a “Skip to main content” link.
  - Menus close with Esc and return focus to their button; after you follow an in-page link, focus moves to the target section.
  - Code blocks, the eval table and the eleven-round chart can take focus with Tab and then scroll with the arrow keys. With the chart focused, the up and down arrow keys show each round's date and task numbers.
  - The four steps switch with the arrow keys, Home and End, and steps that aren't showing can still be found with find-in-page.
- **Focus**: every control has a solid 2 px focus outline.
- **Contrast**: text is at least 4.5:1 in both the light and dark themes; input borders and the chart's dots and lines are at least 3:1.
- **Not color alone**: errors, warnings and eval results have icons and text labels, the chart tells with-skill and without-skill apart with filled and hollow dots, and links are always underlined.
- **Light and dark**: the site follows the operating system by default, and the button in the header switches it; the choice is remembered.
- **Motion**
  - When the system's “reduce motion” setting is on, or “Animation” is turned off under sound and motion in the header, the hero conversation is shown all at once, and the scrolling, scorpion cat, number, chart and button animations are disabled.
  - The hero conversation appears one message at a time as you scroll; it doesn't play on its own.
  - The scorpion cat is decoration and doesn't cover content; the hints it gives are also written in each section, and screen readers don't read them.
  - For numbers that count up from 0, screen readers only get the final value.
- **Sound and video**: the video doesn't autoplay. Background music and meows are off by default. Turning them on is remembered, but on your next visit they play only after you press the button. Background music pauses while the video plays.
- **Semantics**: there are header, navigation, main and footer landmarks, and heading levels don't skip. Each language has its own URL and `<html lang>`; form fields have labels, and tables have captions and `scope`.
- **Status messages**: the check result is announced as a one-line summary only, about 0.7 seconds after you stop typing and only when the result changes. The result of copying a command, a failure to load the background music, and what the scorpion cat in the hero says are announced with `role="status"`.
- **Zoom and reflow**: at a width of 320 CSS px no horizontal scrolling is needed, and nothing overflows with the WCAG 1.4.12 text spacing settings applied. Font sizes use rem, so they follow the browser's settings.
- **Touch**: buttons are at least 34 px, header icon buttons on narrow screens 40 px, and input fields at least 44 px tall, all meeting the WCAG 2.5.8 minimum size.
- **No third-party resources**: loading the pages made no requests to other sites in testing.
- **Without JavaScript**: all text content can be read, and the four steps are all listed at once (without the sample output); buttons that can't work are hidden, and “Check before you send” shows an explanation instead.
- **Printing**: the full hero conversation, the four steps with their sample output, the eval table, the FAQ answers and the video's text version are printed; the header and controls aren't.

## How it was tested

Tested in December 2026:

- **Hands-on**: Chrome 159 driven by Playwright on Windows 11, with six window sizes (1440×900 to 320×256), light and dark, all four languages, keyboard operation, text spacing settings and JavaScript turned off. Printing, reduced motion and forced colors (Windows high contrast) were checked with the browser's emulation.
- **Contrast**: calculated from the color values in the CSS, not measured from on-screen pixels.
- **Automated**: in Lighthouse 13.7's accessibility audit, all four languages score 100 in both the mobile and desktop settings. Automated checks find only some problems.
- **Not yet tested**: screen readers (NVDA, JAWS, VoiceOver, TalkBack), physical mobile devices, actual printing, Firefox and Safari, and real browser zoom.

## Known limitations

- **The demo video** is voiced in Mandarin, with Chinese and English subtitles burned into the picture, so they can't be turned off or resized; there are also no Japanese or Korean subtitles and no audio description. A text version below the video, in four languages, gives each chapter's on-screen text, lines and rule cards.
- **Without JavaScript**, “Check before you send” can't recalculate, and you have to select and copy the install command yourself.

## Reporting a barrier

- [Open an issue](https://github.com/Scorpio-meow/Threads-skill/issues/new/choose) with “Project site issue”, choose “Accessibility barrier” as the type, and include your browser, device and any assistive technology.
- If the issue form doesn't work for you, you can post in [Discussions](https://github.com/Scorpio-meow/Threads-skill/discussions) instead.

This project is maintained by one person, who will reply as soon as possible and update this statement after fixes.

Last updated: 2026-12-26
