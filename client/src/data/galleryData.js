import receptionLobbyImg from '../assets/images/reception-lobby.jpg';
import heroWorkspaceImg from '../assets/images/hero-workspace.jpg';
import executiveCabinImg from '../assets/images/executive-cabin.jpg';
import boardroomImg from '../assets/images/boardroom.jpg';
import cafeteriaLoungeImg from '../assets/images/cafeteria-lounge.jpg';
import corporateExteriorImg from '../assets/images/corporate-exterior.jpg';

export const galleryCategories = [
    'All',
    'Reception',
    'Open Workstations',
    'Executive Cabins',
    'Boardroom',
    'Cafeteria',
    'Exterior',
];

export const galleryData = [
    { id: 1, title: 'Grand Reception Lobby', category: 'Reception', image: receptionLobbyImg },
    { id: 2, title: 'Open Collaborative Workstations', category: 'Open Workstations', image: heroWorkspaceImg },
    { id: 3, title: 'Leadership Executive Cabin', category: 'Executive Cabins', image: executiveCabinImg },
    { id: 4, title: 'Corporate Boardroom', category: 'Boardroom', image: boardroomImg },
    { id: 5, title: 'Cafeteria & Breakout Lounge', category: 'Cafeteria', image: cafeteriaLoungeImg },
    { id: 6, title: 'FBD One Corporate Park Exterior', category: 'Exterior', image: corporateExteriorImg },
];
