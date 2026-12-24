<a id="readme-top"></a>

<!-- PROJECT SHIELDS -->

[![CC BY-NC 4.0][license-shield]][license-url]
[![LinkedIn][linkedin-shield]][linkedin-url]

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/Nagell/catch-up">
    <img src="docs/logo.svg" alt="catch-up logo" width="80" height="80">
  </a>

  <h3 align="center">catch-up</h3>

  <p align="center">
    Learn the web platform by fixing broken code and watching what changes
    <br />
    <a href="./docs/DEVELOPMENT.md"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/Nagell/catch-up/issues/new?labels=bug">Report Bug</a>
    ·
    <a href="https://github.com/Nagell/catch-up/issues/new?labels=enhancement">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->

## About The Project

<img src="docs/screenshot.png" alt="Lesson screen: theory and checks on the left, the code editor in the middle, the live preview and the screen reader guide in step mode on the right">

Every year I fill in State of JS, State of CSS and State of HTML, tick "heard of it, never used it" on half of the list, and then somehow never find the time to learn any of it. Reading articles doesn't stick either. So this is the place to catch up by doing: short theory, then broken code you fix while the app shows you the consequences live.

The first course is **ARIA basics**: 14 lessons and 18 exercises, from "use the element that exists" up to tabs, a modal dialog, a combobox and a menu button. While you type, the workspace shows:

- what a screen reader would announce, read top to bottom or stepped through like a screen reader user (a simulated reader, the lessons say where real ones differ)
- the accessibility tree the browser computes for your markup
- checks that test behaviour, not your exact code, plus an axe-core audit and hints that point you to the native element first

Lessons are Markdown files with a small `checks.ts` next to them, grouped into courses, so new ones (CSS, Vue, the new JS and HTML features) slot in without touching the app. Everything runs in the browser, there is no backend, and your progress stays in local storage.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

- [![Vue][Vue]][Vue-url]
- [![Vite][Vite]][Vite-url]
- [![TypeScript][TypeScript]][TypeScript-url]
- [![Tailwind CSS][Tailwind CSS]][Tailwind CSS-url]
- [![Shadcn-vue][Shadcn-vue]][Shadcn-vue-url]
- [![Lucide][Lucide]][Lucide-url]
- [![Vitest][Vitest]][Vitest-url]

Plus CodeMirror for the editor, `@guidepup/virtual-screen-reader`, `dom-accessibility-api` and axe-core for the analysis, and Inter with JetBrains Mono as fonts.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en/) 22 or newer
- pnpm

  ```sh
  npm install pnpm -g
  ```

### Installation

1. Clone the repository

   ```sh
   git clone https://github.com/Nagell/catch-up.git
   ```

2. Install packages

   ```sh
   pnpm install
   ```

3. Start the development server

   ```sh
   pnpm dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) and start with lesson 1.

5. To run the tests (they run in a real Chromium through Playwright), install the browser once

   ```sh
   pnpm exec playwright install chromium
   pnpm test
   ```

How lessons, checks and the engine work, and how to write a new lesson, is in the [development docs](./docs/DEVELOPMENT.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->

## Roadmap

- [x] Lesson engine: live preview, simulated screen reader, accessibility tree, behaviour checks, axe-core audit
- [x] Courses and lessons as Markdown, with a lesson scaffold (`pnpm new-lesson`)
- [x] ARIA basics course: 14 lessons, 18 exercises
- [x] Step mode: use the preview with real keys while the guide follows focus
- [x] Resizable panes, light and dark theme, works on a phone
- [x] Rebuild on Tailwind CSS and shadcn-vue
- [ ] CSS for accessibility course: focus styles, reduced motion, contrast, forced colours, reflow
- [ ] Vue course
- [ ] New CSS features, year by year (the State of CSS kind)
- [ ] New JavaScript and HTML features (State of JS and State of HTML)
- [ ] Deploy it somewhere

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->

## License

Distributed under the CC BY-NC 4.0 License. See `LICENSE` for more information.

[![CC BY-NC 4.0][cc-by-nc-image]][cc-by-nc]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->

## Contact

Dawid Nitka - [LinkedIn][linkedin-url]

Project Link: [https://github.com/Nagell/catch-up](https://github.com/Nagell/catch-up)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->

## Acknowledgments

- [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [Guidepup Virtual Screen Reader](https://github.com/guidepup/virtual-screen-reader)
- [axe-core](https://github.com/dequelabs/axe-core)
- [Best-README-Template](https://github.com/othneildrew/Best-README-Template)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->

[license-shield]: https://img.shields.io/badge/License-CC%20BY--NC%204.0-lightgrey.svg?style=for-the-badge
[license-url]: ./LICENSE
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555
[linkedin-url]: https://www.linkedin.com/in/dawidnitka
[Vue]: https://img.shields.io/badge/Vue-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white
[Vue-url]: https://vuejs.org/
[Vite]: https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white
[Vite-url]: https://vite.dev/
[TypeScript]: https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Tailwind CSS]: https://img.shields.io/badge/Tailwind-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white
[Tailwind CSS-url]: https://tailwindcss.com/
[Shadcn-vue]: https://img.shields.io/badge/Shadcn_vue-000000?style=for-the-badge&logo=shadcn/ui&logoColor=white
[Shadcn-vue-url]: https://www.shadcn-vue.com/
[Lucide]: https://img.shields.io/badge/Lucide-f67373?style=for-the-badge&logo=lucide&logoColor=white
[Lucide-url]: https://lucide.dev/
[Vitest]: https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white
[Vitest-url]: https://vitest.dev/
[cc-by-nc]: https://creativecommons.org/licenses/by-nc/4.0/
[cc-by-nc-image]: https://licensebuttons.net/l/by-nc/4.0/88x31.png
