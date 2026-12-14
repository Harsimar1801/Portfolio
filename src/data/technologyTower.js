import { skills } from './skills.js'
import { projects } from './projects.js'
import { associatedProjects } from './skillEvidence.js'

const layers = [
  {
    id: 'frontend', name: 'Frontend', category: 'Frontend Development',
    description: 'Building interfaces that adapt to different screens, from page structure to interactive components.',
    dialogue: 'Try React.js. You can follow it from a clinic website to the deployment dashboard in DeployX.',
  },
  {
    id: 'backend', name: 'Backend', category: 'Backend Development',
    description: 'Handling requests, exchanging data with services and building the logic behind an interface.',
    dialogue: 'MindCare is a good place to start. Harsimar explored how a Node.js service could connect to conversational AI.',
  },
  {
    id: 'ai', name: 'AI & Machine Learning', label: 'AI & ML', category: 'AI and Computer Vision',
    description: 'Finding objects and tracking movement in images, and connecting applications to AI services.',
    dialogue: 'Look at the two vision experiments. One finds objects in a scene. The other follows a person’s pose through a squat.',
  },
  {
    id: 'data', name: 'Databases', category: 'Databases',
    description: 'Organizing records, querying related tables and modeling flexible documents.',
    dialogue: 'Patient Health Hub lists PostgreSQL in its planned stack. The project is still taking shape.',
  },
  {
    id: 'cloud', name: 'Cloud & DevOps', category: 'DevOps and Cloud',
    description: 'Version control, containers and deployment workflows, including tools Harsimar is currently learning.',
    dialogue: 'Choose Docker to see how DeployX isolates an application from the rest of the server.',
  },
  {
    id: 'core', name: 'Core Computer Science', label: 'Core CS', category: 'Computer Science Fundamentals',
    description: 'Choosing data structures, comparing algorithms and understanding how computers run programs.',
    dialogue: 'Try tracing an object detection pipeline in Python. Which step would you measure first?',
  },
]

const placement = {
  JavaScript: 'frontend', 'Visual Studio Code': 'frontend', Postman: 'backend', npm: 'backend',
  SQL: 'data', 'Database Management Systems': 'data', 'AI API Integration': 'ai',
}

// Keep the full record names in the item readout and accessible labels.
const shortNames = {
  'Responsive Design Fundamentals': 'Responsive design',
  'Authentication and Backend Fundamentals': 'Authentication basics',
  'REST API Development': 'REST APIs',
  'Computer Vision Fundamentals': 'Computer vision',
  'Machine Learning Fundamentals': 'Machine learning',
  'YOLOv3 Object Detection': 'YOLOv3',
  'Hand Detection Concepts': 'Hand detection',
  'Database Management Systems': 'DBMS',
  'Data Structures and Algorithms': 'DSA',
  'Object-Oriented Programming': 'OOP',
  'Time and Space Complexity': 'Complexity',
  'Sorting and Searching': 'Sort & search',
  'Hash Maps and Hash Sets': 'Hash maps & sets',
  'Computer Networks': 'Networks',
  'Operating Systems': 'OS',
}

// Short definitions describe the technology. Experience and project status come from portfolio records.
const purposes = {
  Java: 'Write applications using classes and a portable runtime.',
  Python: 'Process data, automate tasks and run computer vision workflows.',
  C: 'Work directly with memory and low-level program logic.',
  'C++': 'Build efficient programs using data structures, classes and templates.',
  JavaScript: 'Respond to browser events and update interfaces as data changes.',
  SQL: 'Query, join and update records in relational databases.',
  HTML5: 'Give web pages meaningful structure and accessible controls.',
  CSS3: 'Control layout, spacing, color and responsive presentation.',
  'React.js': 'Build interactive interfaces from reusable components and state.',
  'Tailwind CSS': 'Compose layouts and visual styles using utility classes.',
  'Responsive Design Fundamentals': 'Adapt layouts and controls to different viewport sizes.',
  'Node.js': 'Run JavaScript on a server and handle asynchronous requests.',
  'Express.js': 'Route HTTP requests through middleware to application logic.',
  'REST API Development': 'Expose resources through HTTP endpoints with predictable responses.',
  'API Integration': 'Connect services by sending requests and handling responses.',
  'JSON Handling': 'Encode, parse and check structured data exchanged between systems.',
  'Authentication and Backend Fundamentals': 'Verify identity and control access to server resources.',
  PostgreSQL: 'Store relational data with constraints, transactions and SQL queries.',
  MongoDB: 'Store and retrieve records as flexible documents.',
  'SQL Fundamentals': 'Filter, aggregate and join rows across tables.',
  OpenCV: 'Read images and process video frames for visual analysis.',
  'YOLOv3 Object Detection': 'Locate and classify objects in an image.',
  'Computer Vision Fundamentals': 'Extract useful information from pixels and image features.',
  'Hand Detection Concepts': 'Identify hands and track their positions in a scene.',
  MediaPipe: 'Identify landmarks on the body to analyze movement.',
  'Machine Learning Fundamentals': 'Use patterns learned from examples to make predictions.',
  'AI API Integration': 'Send inputs to an AI service and handle its response.',
  Git: 'Track changes and merge contributions across branches.',
  GitHub: 'Host Git repositories and collaborate on code changes.',
  Docker: 'Package applications with their dependencies in isolated containers.',
  'CI/CD Fundamentals': 'Automate checks, builds and releases after code changes.',
  'GitHub Actions Concepts': 'Run automated workflows in response to repository events.',
  'Linux and Ubuntu': 'Manage processes, permissions and files on a Linux system.',
  AWS: 'Provision cloud resources for computing, storage and networking.',
  Kubernetes: 'Schedule containers and manage how services scale and recover.',
  Terraform: 'Define infrastructure in version-controlled configuration files.',
  Nginx: 'Serve static files and forward requests to application servers.',
  'Docker Compose': 'Configure and run multiple containerized services together.',
  'Visual Studio Code': 'Edit, navigate and debug source code.',
  Postman: 'Send test requests to APIs and inspect their responses.',
  npm: 'Manage JavaScript dependencies and run project scripts.',
  'Data Structures and Algorithms': 'Choose how to organize data and solve problems efficiently.',
  'Object-Oriented Programming': 'Model behavior and state using objects and classes.',
  'Database Management Systems': 'Manage storage, indexing, consistency and concurrent queries.',
  'Operating Systems': 'Study how processes share memory, files and processor time.',
  'Computer Networks': 'Understand how devices exchange data through network protocols.',
  'Time and Space Complexity': 'Compare how runtime and memory grow with input size.',
  'Trees and Graphs': 'Represent hierarchies and networks, then traverse their connections.',
  'Sorting and Searching': 'Order values and locate items efficiently.',
  'Stacks and Queues': 'Process items in last-in or first-in order.',
  'Hash Maps and Hash Sets': 'Look up keys and track unique values using hashes.',
}

// A stack listing alone is insufficient evidence of implementation.
const examples = {
  'clinic-website': { use: 'Healthcare interface', tools: ['HTML5', 'CSS3', 'React.js', 'JavaScript'] },
  'photography-portfolio': { use: 'Photo gallery layout', tools: ['HTML5', 'CSS3'] },
  deployx: { use: 'Dashboard', tools: ['React.js'] },
  mindcare: { use: 'Prototype experiments', tools: ['Node.js', 'AI API Integration'] },
  'computer-vision-object-detection': { use: 'Object detection', tools: ['OpenCV', 'YOLOv3 Object Detection', 'Python'] },
  'squat-pose-analyser': { use: 'Pose analysis experiment', tools: ['OpenCV', 'MediaPipe', 'Machine Learning Fundamentals'] },
}

function projectExamples(skill) {
  const matches = associatedProjects(skill, projects)
  return projects.flatMap(project => {
    const example = examples[project.id]
    if (example?.tools.includes(skill.name) && (matches.includes(project) || skill.name === 'AI API Integration')) {
      return [{ project, use: example.use }]
    }
    if (!matches.includes(project)) return []
    if (project.id === 'deployx' && skill.name === 'Docker') return [{ project, use: 'Container isolation · résumé' }]
    return [{ project, listedOnly: true, use: 'Stack · ' + project.status.toLowerCase() }]
  })
}

export const towerLayers = layers.map(layer => {
  const items = skills.filter(skill => {
    const destination = placement[skill.name] ?? layers.find(entry => entry.category === skill.category)?.id ?? 'core'
    return destination === layer.id
  }).map(skill => ({
    ...skill,
    label: shortNames[skill.name] || skill.name,
    purpose: purposes[skill.name] || skill.description,
    examples: projectExamples(skill),
  }))
  const related = new Map()
  for (const item of items) {
    for (const example of item.examples) {
      const previous = related.get(example.project.id)
      if (!previous || previous.listedOnly) related.set(example.project.id, example)
    }
  }
  return { ...layer, items, examples: [...related.values()] }
})
