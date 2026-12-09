// Service worker for the captain app (install like an app + trip notifications).
import {makeSW, swResponse} from './_sw.js';
export const onRequestGet = () => swResponse(makeSW('/captain', 'عندك رحلة جديدة — افتح التطبيق'));
