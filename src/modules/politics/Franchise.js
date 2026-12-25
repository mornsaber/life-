/**
 * Who was a citizen of the vote by descent: apartheid's franchise, the first peoples of the settler
 * states (Aboriginal Australians federally from 1962, status Indians in Canada from 1960, American
 * Indians from 1924 and in Arizona and New Mexico from 1948), the colonies' votes for their Europeans.
 * The rules live with each people's standing (world/Standing.js); politics asks here, so an elector
 * barred by descent can neither vote nor stand (candidates had to be electors).
 */
import { standingVote } from '../world/Standing.js';
import { yearNow, PRESENT } from '../world/Eras.js';

export const descentBar = (state) => (state?.era && yearNow(state) < PRESENT ? standingVote(state) : null);
