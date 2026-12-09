// Service worker for the staff app (install like an app + a notification for every new / paid / cancelled booking).
import {makeSW, swResponse} from './_sw.js';
export const onRequestGet = () => swResponse(makeSW('/staff', 'فيه حجز جديد — افتح التطبيق'));
