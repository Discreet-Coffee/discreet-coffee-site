// /x/…: a link that shows what it is when it's shared (src/edge/share.js)
import { share } from '../../src/edge/share.js';
export const onRequest = (context) => share('x', context);
