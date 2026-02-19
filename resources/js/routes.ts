export {
    dashboard,
    search,
    pinned,
    trash,
    login,
    logout,
    register,
    home,
} from './routes/index';
import notesRoutes from './routes/notes';
import foldersRoutes from './routes/folders';
import tagsRoutes from './routes/tags';

export const notes = notesRoutes.index;
export const folders = foldersRoutes.index;
export const tags = tagsRoutes.index;
