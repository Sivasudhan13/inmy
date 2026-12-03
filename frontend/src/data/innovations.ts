export interface InnovationInterest {
  id: string;
  title: string;
  status: 'Applied & Research' | 'Exploratory Research';
  description: string;
  iconName: 'sparkles' | 'brain' | 'activity' | 'eye' | 'workflow' | 'cpu';
}

export const INNOVATION_INTERESTS: InnovationInterest[] = [
  {
    id: 'artificial-intelligence',
    title: 'Artificial Intelligence',
    status: 'Applied & Research',
    description:
      'Exploring generative models, intelligent assistants, and applied machine learning systems for real-world software.',
    iconName: 'sparkles',
  },
  {
    id: 'neuroscience',
    title: 'Neuroscience',
    status: 'Exploratory Research',
    description:
      'Studying cognitive technology concepts, neural data analysis, and how computational tools can support neuroscience research.',
    iconName: 'brain',
  },
  {
    id: 'brain-computer-interface',
    title: 'Brain-Computer Interface',
    status: 'Exploratory Research',
    description:
      'Investigating EEG signal processing concepts and non-invasive human-computer interaction paradigms.',
    iconName: 'activity',
  },
  {
    id: 'computer-vision',
    title: 'Computer Vision',
    status: 'Exploratory Research',
    description:
      'Experimenting with visual perception, spatial understanding, and automated image analysis concepts.',
    iconName: 'eye',
  },
  {
    id: 'intelligent-automation',
    title: 'Intelligent Automation',
    status: 'Applied & Research',
    description:
      'Designing connected workflows, smart system integrations, and AI-assisted operational pipelines.',
    iconName: 'workflow',
  },
  {
    id: 'emerging-technologies',
    title: 'Emerging Technologies',
    status: 'Exploratory Research',
    description:
      'Evaluating spatial computing, extended reality, and next-generation human-machine interfaces.',
    iconName: 'cpu',
  },
];
