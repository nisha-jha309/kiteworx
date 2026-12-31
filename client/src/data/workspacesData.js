import heroWorkspaceImg from '../assets/images/hero-workspace.webp';
import aboutOfficeImg from '../assets/images/about-office.jpg';
import executiveCabinImg from '../assets/images/executive-cabin.webp';
import boardroomImg from '../assets/images/boardroom.webp';
import cafeteriaLoungeImg from '../assets/images/cafeteria-lounge.webp';

export const workspacesData = [
    {
        id: 'open',
        title: 'Open Workspaces',
        description: 'Contemporary workstations designed to encourage productivity, collaboration and seamless teamwork.',
        image: heroWorkspaceImg,
        span: 'lg:col-span-2',
    },
    {
        id: 'private',
        title: 'Private Team Offices',
        description: 'Dedicated office spaces for businesses seeking privacy, focus and flexibility.',
        image: aboutOfficeImg,
        span: '',
    },
    {
        id: 'executive',
        title: 'Executive Cabins',
        description: 'Spacious, professionally designed cabins for business leaders, senior management and focused discussions.',
        image: executiveCabinImg,
        span: '',
    },
    {
        id: 'boardroom',
        title: 'Meeting & Boardrooms',
        description: 'Professional spaces for presentations, client meetings, brainstorming sessions and important business conversations.',
        image: boardroomImg,
        span: '',
    },
    {
        id: 'cafeteria',
        title: 'Cafeteria & Breakout Spaces',
        description: 'Relax, recharge and connect with colleagues in a welcoming shared environment.',
        image: cafeteriaLoungeImg,
        span: '',
    },
];
