import Message from "./Message"
import {uiStringsFor} from "../../lib/ui-strings"
import {Paper} from './Reading'
import type {NativeRouteProps} from './registry'
export default function Contact(page:NativeRouteProps){return <Paper page={page} kind="contact"><Message u={uiStringsFor(page.config.language)}/></Paper>}
