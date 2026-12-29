import gateway from '../_gateway.js';
export const config = { runtime: 'edge' };
export default (request) => gateway(request, 1);
