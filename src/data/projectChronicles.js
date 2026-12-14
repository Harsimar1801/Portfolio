import { projects } from './projects.js'
import { skills } from './skills.js'

// The preview uses existing development captures. Vite removes it from production.
// Published entries opt in by adding an ordered chapters array in projects.js.
const preview = import.meta.env?.DEV ? {
  id: 'harsimar-exe',
  title: 'HARSIMAR.EXE',
  category: 'Interactive portfolio',
  status: 'Development preview',
  featured: true,
  image: '/docs/screenshots/phase-11.1/menu.png',
  shortDescription: 'One portfolio, two ways to explore it.',
  technologies: ['React', 'Phaser 3', 'Vite'],
  github: 'https://github.com/Harsimar1801/Portfolio',
  chapters: [
    {
      layout: 'intro', title: 'HARSIMAR.EXE',
      description: 'How do you build a town worth exploring and still let a recruiter find a project in seconds?',
      media: [{
        src: '/docs/screenshots/phase-11.1/menu.png',
        alt: 'The title menu overlooks the moonlit town from a mountain ledge.',
        caption: 'The opening menu gives both routes equal billing.',
      }],
      dialogue: 'Try the two entrances. They lead to the same work.',
    },
    {
      layout: 'image', title: 'A town you can read',
      description: 'Each building answers a question about the developer. The clock at the center keeps the résumé easy to find.',
      media: [{
        src: '/docs/screenshots/phase-5/player-down.png',
        alt: 'The playable town with a central clock, paths and named buildings.',
        caption: 'Town layout during character development.',
      }],
      dialogue: 'The workshop is mine. Walk to the door or select the building itself.',
    },
    {
      layout: 'comparison', title: 'The same workshop, two ways in',
      description: 'A visitor can inspect a terminal in the workshop or browse the same project from Quick Portfolio. Both views read the same project record.',
      media: [
        { src: '/docs/screenshots/aegis/terminal-1366.png', alt: 'The monitoring terminal in the RPG workshop.', caption: 'In town · Project Center' },
        { src: '/docs/screenshots/aegis/card-1366.png', alt: 'The AEGIS entry in Quick Portfolio.', caption: 'On the web · Quick Portfolio' },
      ],
      dialogue: 'That shield marks a planned monitoring platform. Its entry separates the roadmap from confirmed work.',
    },
    {
      layout: 'text-image', title: 'Make room for a thumb',
      description: 'On phones, the movement pad and interaction button sit on opposite sides. A visitor can also skip movement entirely and open the portfolio from the menu.',
      media: [{ src: '/docs/screenshots/phase-5/phone-dialogue.png', alt: 'A town conversation in a narrow phone viewport.', caption: 'Portrait layout · resident dialogue' }],
      dialogue: 'The dialogue uses the resident’s own sprite, so you can recognize who’s speaking.',
    },
    {
      layout: 'metrics', title: 'One inventory, six layers',
      description: 'In the Developer Lab, selecting a circuit board filters the inventory. Selecting an individual tool reveals its purpose and the relevant project evidence.',
      metrics: [{ value: skills.length, label: 'Skills in the shared inventory' }, { value: projects.length, label: 'Project records' }],
      media: [{ src: '/docs/screenshots/phase-12.1/inventory.jpg', alt: 'The AI board selected with OpenCV and two linked projects.', caption: 'OpenCV links to object detection and pose analysis.' }],
      dialogue: 'Those counts come directly from the portfolio files. They change when a record is added.',
    },
    {
      layout: 'conclusion', title: 'The next chapter',
      description: 'The town and Quick Portfolio now share their project records. This preview explores a longer format for projects with enough screenshots and engineering notes to tell their story.',
      media: [{ src: '/docs/screenshots/phase-9.1/hero.png', alt: 'Quick Portfolio’s mountain landscape and developer introduction.', caption: 'The direct route into the portfolio.' }],
      dialogue: 'You can return to the gallery exactly where you left it.',
    },
  ],
} : null

export const galleryProjects = preview ? [preview, ...projects] : projects
export const storyFor = id => galleryProjects.find(project => project.id === id && project.chapters?.length)
export const storyHash = id => '#portfolio/projects/' + encodeURIComponent(id)
