import helmet from "helmet";
import { Scripts } from "react-router-dom";

export const helmetMiddleware = helmet({
    hidePoweredBy:true,
    frameguard: {action: 'deny'},
    noSniff:true,
    contentSecurityPolicy:{
        directives:{
            defaultSrc: ["'self'"],
            scriptSrc:["'self'","'unsafe-inline'","https://cdn.jsdelivr.net"],
            styleSrc: ["'self'","'unsafe-inline'","https://cdn.jsdelivr.net"],
            imgSrc:["'self'","data:","https:"],
            connectSrc:["'self'"]
        }
    }
})