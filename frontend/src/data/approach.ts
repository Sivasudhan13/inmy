export interface ApproachStep {
  number: string;
  title: string;
  description: string;
  detail: string;
}

export const APPROACH_STEPS: ApproachStep[] = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Understand the problem, explore possibilities and identify opportunities.',
    detail: 'First-principles framing & domain immersion',
  },
  {
    number: '02',
    title: 'Research',
    description:
      'Study technologies, investigate ideas and evaluate feasibility.',
    detail: 'Technical validation & frontier exploration',
  },
  {
    number: '03',
    title: 'Design',
    description:
      'Create intuitive experiences and thoughtful system architectures.',
    detail: 'Interface clarity & modular system blueprints',
  },
  {
    number: '04',
    title: 'Engineer',
    description:
      'Build scalable, reliable and intelligent digital solutions.',
    detail: 'Precision implementation & rigorous testing',
  },
  {
    number: '05',
    title: 'Evolve',
    description:
      'Test, improve and continuously innovate.',
    detail: 'Iterative refinement & long-term adaptability',
  },
];
