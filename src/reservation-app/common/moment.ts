import * as momentTimezone from 'moment-timezone';
import * as momentRange from 'moment-range';

const moment = momentRange.extendMoment(momentTimezone);

require('spotoninc-moment-round').monkey(moment);

export default moment;