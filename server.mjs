import {createServer} from 'node:http';
import handler from './lib/handler.mjs';
process.env.APP_ORIGIN ||= 'http://localhost:3000';
process.env.USE_LOCAL_STORE ||= '1';
createServer(handler).listen(Number(process.env.PORT||3000),()=>console.log('Taste Interpreter running'));
