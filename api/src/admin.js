import { mountPub } from './admin_r_pub.js';
import { mountMw } from './admin_r_mw.js';
import { mountAuth } from './admin_r_auth.js';
import { mountPeople } from './admin_r_people.js';
import { mountPhotos } from './admin_r_photos.js';
import { mountSolread } from './admin_r_solread.js';
import { mountRevs } from './admin_r_revs.js';
import { mountImages } from './admin_r_images.js';
import { mountSolwrite } from './admin_r_solwrite.js';
import { mountManage } from './admin_r_manage.js';
import { mountRecover } from './admin_r_recover.js';

export function mountAdmin(app) {
  mountPub(app);
  mountMw(app);
  mountAuth(app);
  mountPeople(app);
  mountPhotos(app);
  mountSolread(app);
  mountRevs(app);
  mountImages(app);
  mountSolwrite(app);
  mountManage(app);
  mountRecover(app);
}
