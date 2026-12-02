/**
 * 《INK SQUAD · 小鱼彩墨行动》v3.0 离线合包经典脚本（同时兼容 file:// 直开与 http:// 访问）
 * 由 build_bundle.mjs 从 ES 模块源码自动合包生成，请勿手工改动本文件。
 */
(function () {
  'use strict';

  const __tsFsrs = (function () {
var State = /* @__PURE__ */ ((State2) => {
  State2[State2["New"] = 0] = "New";
  State2[State2["Learning"] = 1] = "Learning";
  State2[State2["Review"] = 2] = "Review";
  State2[State2["Relearning"] = 3] = "Relearning";
  return State2;
})(State || {});
var Rating = /* @__PURE__ */ ((Rating2) => {
  Rating2[Rating2["Manual"] = 0] = "Manual";
  Rating2[Rating2["Again"] = 1] = "Again";
  Rating2[Rating2["Hard"] = 2] = "Hard";
  Rating2[Rating2["Good"] = 3] = "Good";
  Rating2[Rating2["Easy"] = 4] = "Easy";
  return Rating2;
})(Rating || {});

class TypeConvert {
  static card(card) {
    return {
      ...card,
      state: TypeConvert.state(card.state),
      due: TypeConvert.time(card.due),
      last_review: card.last_review ? TypeConvert.time(card.last_review) : void 0
    };
  }
  static rating(value) {
    if (typeof value === "string") {
      const firstLetter = value.charAt(0).toUpperCase();
      const restOfString = value.slice(1).toLowerCase();
      const ret = Rating[`${firstLetter}${restOfString}`];
      if (ret === void 0) {
        throw new Error(`Invalid rating:[${value}]`);
      }
      return ret;
    } else if (typeof value === "number") {
      return value;
    }
    throw new Error(`Invalid rating:[${value}]`);
  }
  static state(value) {
    if (typeof value === "string") {
      const firstLetter = value.charAt(0).toUpperCase();
      const restOfString = value.slice(1).toLowerCase();
      const ret = State[`${firstLetter}${restOfString}`];
      if (ret === void 0) {
        throw new Error(`Invalid state:[${value}]`);
      }
      return ret;
    } else if (typeof value === "number") {
      return value;
    }
    throw new Error(`Invalid state:[${value}]`);
  }
  static time(value) {
    const date = new Date(value);
    if (typeof value === "object" && value !== null && !Number.isNaN(Date.parse(value) || +date)) {
      return date;
    } else if (typeof value === "string") {
      const timestamp = Date.parse(value);
      if (!Number.isNaN(timestamp)) {
        return new Date(timestamp);
      } else {
        throw new Error(`Invalid date:[${value}]`);
      }
    } else if (typeof value === "number") {
      return new Date(value);
    }
    throw new Error(`Invalid date:[${value}]`);
  }
  static review_log(log) {
    return {
      ...log,
      due: TypeConvert.time(log.due),
      rating: TypeConvert.rating(log.rating),
      state: TypeConvert.state(log.state),
      review: TypeConvert.time(log.review)
    };
  }
}

Date.prototype.scheduler = function(t, isDay) {
  return date_scheduler(this, t, isDay);
};
Date.prototype.diff = function(pre, unit) {
  return date_diff(this, pre, unit);
};
Date.prototype.format = function() {
  return formatDate(this);
};
Date.prototype.dueFormat = function(last_review, unit, timeUnit) {
  return show_diff_message(this, last_review, unit, timeUnit);
};
function date_scheduler(now, t, isDay) {
  return new Date(
    isDay ? TypeConvert.time(now).getTime() + t * 24 * 60 * 60 * 1e3 : TypeConvert.time(now).getTime() + t * 60 * 1e3
  );
}
function date_diff(now, pre, unit) {
  if (!now || !pre) {
    throw new Error("Invalid date");
  }
  const diff = TypeConvert.time(now).getTime() - TypeConvert.time(pre).getTime();
  let r = 0;
  switch (unit) {
    case "days":
      r = Math.floor(diff / (24 * 60 * 60 * 1e3));
      break;
    case "minutes":
      r = Math.floor(diff / (60 * 1e3));
      break;
  }
  return r;
}
function formatDate(dateInput) {
  const date = TypeConvert.time(dateInput);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  return `${year}-${padZero(month)}-${padZero(day)} ${padZero(hours)}:${padZero(
    minutes
  )}:${padZero(seconds)}`;
}
function padZero(num) {
  return num < 10 ? `0${num}` : `${num}`;
}
const TIMEUNIT = [60, 60, 24, 31, 12];
const TIMEUNITFORMAT = ["second", "min", "hour", "day", "month", "year"];
function show_diff_message(due, last_review, unit, timeUnit = TIMEUNITFORMAT) {
  due = TypeConvert.time(due);
  last_review = TypeConvert.time(last_review);
  if (timeUnit.length !== TIMEUNITFORMAT.length) {
    timeUnit = TIMEUNITFORMAT;
  }
  let diff = due.getTime() - last_review.getTime();
  let i = 0;
  diff /= 1e3;
  for (i = 0; i < TIMEUNIT.length; i++) {
    if (diff < TIMEUNIT[i]) {
      break;
    } else {
      diff /= TIMEUNIT[i];
    }
  }
  return `${Math.floor(diff)}${unit ? timeUnit[i] : ""}`;
}
function fixDate(value) {
  return TypeConvert.time(value);
}
function fixState(value) {
  return TypeConvert.state(value);
}
function fixRating(value) {
  return TypeConvert.rating(value);
}
const Grades = Object.freeze([
  Rating.Again,
  Rating.Hard,
  Rating.Good,
  Rating.Easy
]);
const FUZZ_RANGES = [
  {
    start: 2.5,
    end: 7,
    factor: 0.15
  },
  {
    start: 7,
    end: 20,
    factor: 0.1
  },
  {
    start: 20,
    end: Infinity,
    factor: 0.05
  }
];
function get_fuzz_range(interval, elapsed_days, maximum_interval) {
  let delta = 1;
  for (const range of FUZZ_RANGES) {
    delta += range.factor * Math.max(Math.min(interval, range.end) - range.start, 0);
  }
  interval = Math.min(interval, maximum_interval);
  let min_ivl = Math.max(2, Math.round(interval - delta));
  const max_ivl = Math.min(Math.round(interval + delta), maximum_interval);
  if (interval > elapsed_days) {
    min_ivl = Math.max(min_ivl, elapsed_days + 1);
  }
  min_ivl = Math.min(min_ivl, max_ivl);
  return { min_ivl, max_ivl };
}
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
function dateDiffInDays(last, cur) {
  const utc1 = Date.UTC(
    last.getUTCFullYear(),
    last.getUTCMonth(),
    last.getUTCDate()
  );
  const utc2 = Date.UTC(
    cur.getUTCFullYear(),
    cur.getUTCMonth(),
    cur.getUTCDate()
  );
  return Math.floor(
    (utc2 - utc1) / 864e5
    /** 1000 * 60 * 60 * 24*/
  );
}

const ConvertStepUnitToMinutes = (step) => {
  const unit = step.slice(-1);
  const value = parseInt(step.slice(0, -1), 10);
  if (Number.isNaN(value) || !Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid step value: ${step}`);
  }
  switch (unit) {
    case "m":
      return value;
    case "h":
      return value * 60;
    case "d":
      return value * 1440;
    default:
      throw new Error(`Invalid step unit: ${step}, expected m/h/d`);
  }
};
const BasicLearningStepsStrategy = (params, state, cur_step) => {
  const learning_steps = state === State.Relearning || state === State.Review ? params.relearning_steps : params.learning_steps;
  const steps_length = learning_steps.length;
  if (steps_length === 0 || cur_step >= steps_length) return {};
  const firstStep = learning_steps[0];
  const toMinutes = ConvertStepUnitToMinutes;
  const getAgainInterval = () => {
    return toMinutes(firstStep);
  };
  const getHardInterval = () => {
    if (steps_length === 1) return Math.round(toMinutes(firstStep) * 1.5);
    const nextStep = learning_steps[1];
    return Math.round((toMinutes(firstStep) + toMinutes(nextStep)) / 2);
  };
  const getStepInfo = (index) => {
    if (index < 0 || index >= steps_length) {
      return null;
    } else {
      return learning_steps[index];
    }
  };
  const getGoodMinutes = (step) => {
    return toMinutes(step);
  };
  const result = {};
  const step_info = getStepInfo(Math.max(0, cur_step));
  if (state === State.Review) {
    result[Rating.Again] = {
      scheduled_minutes: toMinutes(step_info),
      next_step: 0
    };
    return result;
  } else {
    result[Rating.Again] = {
      scheduled_minutes: getAgainInterval(),
      next_step: 0
    };
    result[Rating.Hard] = {
      scheduled_minutes: getHardInterval(),
      next_step: cur_step
    };
    const next_info = getStepInfo(cur_step + 1);
    if (next_info) {
      const nextMin = getGoodMinutes(next_info);
      if (nextMin) {
        result[Rating.Good] = {
          scheduled_minutes: Math.round(nextMin),
          next_step: cur_step + 1
        };
      }
    }
  }
  return result;
};

function DefaultInitSeedStrategy() {
  const time = this.review_time.getTime();
  const reps = this.current.reps;
  const mul = this.current.difficulty * this.current.stability;
  return `${time}_${reps}_${mul}`;
}
function GenSeedStrategyWithCardId(card_id_field) {
  return function() {
    const card_id = Reflect.get(this.current, card_id_field) ?? 0;
    const reps = this.current.reps;
    return String(card_id + reps || 0);
  };
}

var StrategyMode = /* @__PURE__ */ ((StrategyMode2) => {
  StrategyMode2["SCHEDULER"] = "Scheduler";
  StrategyMode2["LEARNING_STEPS"] = "LearningSteps";
  StrategyMode2["SEED"] = "Seed";
  return StrategyMode2;
})(StrategyMode || {});

class AbstractScheduler {
  last;
  current;
  review_time;
  next = /* @__PURE__ */ new Map();
  algorithm;
  strategies;
  elapsed_days = 0;
  // init
  constructor(card, now, algorithm, strategies) {
    this.algorithm = algorithm;
    this.last = TypeConvert.card(card);
    this.current = TypeConvert.card(card);
    this.review_time = TypeConvert.time(now);
    this.strategies = strategies;
    this.init();
  }
  checkGrade(grade) {
    if (!Number.isFinite(grade) || grade < 0 || grade > 4) {
      throw new Error(`Invalid grade "${grade}",expected 1-4`);
    }
  }
  init() {
    const { state, last_review } = this.current;
    let interval = 0;
    if (state !== State.New && last_review) {
      interval = dateDiffInDays(last_review, this.review_time);
    }
    this.current.last_review = this.review_time;
    this.elapsed_days = interval;
    this.current.elapsed_days = interval;
    this.current.reps += 1;
    let seed_strategy = DefaultInitSeedStrategy;
    if (this.strategies) {
      const custom_strategy = this.strategies.get(StrategyMode.SEED);
      if (custom_strategy) {
        seed_strategy = custom_strategy;
      }
    }
    this.algorithm.seed = seed_strategy.call(this);
  }
  preview() {
    return {
      [Rating.Again]: this.review(Rating.Again),
      [Rating.Hard]: this.review(Rating.Hard),
      [Rating.Good]: this.review(Rating.Good),
      [Rating.Easy]: this.review(Rating.Easy),
      [Symbol.iterator]: this.previewIterator.bind(this)
    };
  }
  *previewIterator() {
    for (const grade of Grades) {
      yield this.review(grade);
    }
  }
  review(grade) {
    const { state } = this.last;
    let item;
    this.checkGrade(grade);
    switch (state) {
      case State.New:
        item = this.newState(grade);
        break;
      case State.Learning:
      case State.Relearning:
        item = this.learningState(grade);
        break;
      case State.Review:
        item = this.reviewState(grade);
        break;
    }
    return item;
  }
  buildLog(rating) {
    const { last_review, due, elapsed_days } = this.last;
    return {
      rating,
      state: this.current.state,
      due: last_review || due,
      stability: this.current.stability,
      difficulty: this.current.difficulty,
      elapsed_days: this.elapsed_days,
      last_elapsed_days: elapsed_days,
      scheduled_days: this.current.scheduled_days,
      learning_steps: this.current.learning_steps,
      review: this.review_time
    };
  }
}

class Alea {
  c;
  s0;
  s1;
  s2;
  constructor(seed) {
    const mash = Mash();
    this.c = 1;
    this.s0 = mash(" ");
    this.s1 = mash(" ");
    this.s2 = mash(" ");
    if (seed == null) seed = Date.now();
    this.s0 -= mash(seed);
    if (this.s0 < 0) this.s0 += 1;
    this.s1 -= mash(seed);
    if (this.s1 < 0) this.s1 += 1;
    this.s2 -= mash(seed);
    if (this.s2 < 0) this.s2 += 1;
  }
  next() {
    const t = 2091639 * this.s0 + this.c * 23283064365386963e-26;
    this.s0 = this.s1;
    this.s1 = this.s2;
    this.c = t | 0;
    this.s2 = t - this.c;
    return this.s2;
  }
  set state(state) {
    this.c = state.c;
    this.s0 = state.s0;
    this.s1 = state.s1;
    this.s2 = state.s2;
  }
  get state() {
    return {
      c: this.c,
      s0: this.s0,
      s1: this.s1,
      s2: this.s2
    };
  }
}
function Mash() {
  let n = 4022871197;
  return function mash(data) {
    data = String(data);
    for (let i = 0; i < data.length; i++) {
      n += data.charCodeAt(i);
      let h = 0.02519603282416938 * n;
      n = h >>> 0;
      h -= n;
      h *= n;
      n = h >>> 0;
      h -= n;
      n += h * 4294967296;
    }
    return (n >>> 0) * 23283064365386963e-26;
  };
}
function alea(seed) {
  const xg = new Alea(seed);
  const prng = () => xg.next();
  prng.int32 = () => xg.next() * 4294967296 | 0;
  prng.double = () => prng() + (prng() * 2097152 | 0) * 11102230246251565e-32;
  prng.state = () => xg.state;
  prng.importState = (state) => {
    xg.state = state;
    return prng;
  };
  return prng;
}

const version="5.2.3";

const default_request_retention = 0.9;
const default_maximum_interval = 36500;
const default_enable_fuzz = false;
const default_enable_short_term = true;
const default_learning_steps = Object.freeze([
  "1m",
  "10m"
]);
const default_relearning_steps = Object.freeze([
  "10m"
]);
const FSRSVersion = `v${version} using FSRS-6.0`;
const S_MIN = 1e-3;
const S_MAX = 36500;
const INIT_S_MAX = 100;
const FSRS5_DEFAULT_DECAY = 0.5;
const FSRS6_DEFAULT_DECAY = 0.1542;
const default_w = Object.freeze([
  0.212,
  1.2931,
  2.3065,
  8.2956,
  6.4133,
  0.8334,
  3.0194,
  1e-3,
  1.8722,
  0.1666,
  0.796,
  1.4835,
  0.0614,
  0.2629,
  1.6483,
  0.6014,
  1.8729,
  0.5425,
  0.0912,
  0.0658,
  FSRS6_DEFAULT_DECAY
]);
const W17_W18_Ceiling = 2;
const CLAMP_PARAMETERS = (w17_w18_ceiling, enable_short_term = default_enable_short_term) => [
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [S_MIN, INIT_S_MAX],
  [1, 10],
  [1e-3, 4],
  [1e-3, 4],
  [1e-3, 0.75],
  [0, 4.5],
  [0, 0.8],
  [1e-3, 3.5],
  [1e-3, 5],
  [1e-3, 0.25],
  [1e-3, 0.9],
  [0, 4],
  [0, 1],
  [1, 6],
  [0, w17_w18_ceiling],
  [0, w17_w18_ceiling],
  [
    enable_short_term ? 0.01 : 0,
    0.8
  ],
  [0.1, 0.8]
];

const clipParameters = (parameters, numRelearningSteps, enableShortTerm = default_enable_short_term) => {
  let w17_w18_ceiling = W17_W18_Ceiling;
  if (Math.max(0, numRelearningSteps) > 1) {
    const value = -(Math.log(parameters[11]) + Math.log(Math.pow(2, parameters[13]) - 1) + parameters[14] * 0.3) / numRelearningSteps;
    w17_w18_ceiling = clamp(+value.toFixed(8), 0.01, 2);
  }
  const clip = CLAMP_PARAMETERS(w17_w18_ceiling, enableShortTerm).slice(
    0,
    parameters.length
  );
  return clip.map(
    ([min, max], index) => clamp(parameters[index] || 0, min, max)
  );
};
const checkParameters = (parameters) => {
  const invalid = parameters.find(
    (param) => !Number.isFinite(param) && !Number.isNaN(param)
  );
  if (invalid !== void 0) {
    throw Error(`Non-finite or NaN value in parameters ${parameters}`);
  } else if (![17, 19, 21].includes(parameters.length)) {
    throw Error(
      `Invalid parameter length: ${parameters.length}. Must be 17, 19 or 21 for FSRSv4, 5 and 6 respectively.`
    );
  }
  return parameters;
};
const migrateParameters = (parameters, numRelearningSteps = 0, enableShortTerm = default_enable_short_term) => {
  if (parameters === void 0) {
    return [...default_w];
  }
  switch (parameters.length) {
    case 21:
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      );
    case 19:
      console.debug("[FSRS-6]auto fill w from 19 to 21 length");
      return clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      ).concat([0, FSRS5_DEFAULT_DECAY]);
    case 17: {
      const w = clipParameters(
        Array.from(parameters),
        numRelearningSteps,
        enableShortTerm
      );
      w[4] = +(w[5] * 2 + w[4]).toFixed(8);
      w[5] = +(Math.log(w[5] * 3 + 1) / 3).toFixed(8);
      w[6] = +(w[6] + 0.5).toFixed(8);
      console.debug("[FSRS-6]auto fill w from 17 to 21 length");
      return w.concat([0, 0, 0, FSRS5_DEFAULT_DECAY]);
    }
    default:
      console.warn("[FSRS]Invalid parameters length, using default parameters");
      return [...default_w];
  }
};
const generatorParameters = (props) => {
  const learning_steps = Array.isArray(props?.learning_steps) ? props.learning_steps : default_learning_steps;
  const relearning_steps = Array.isArray(props?.relearning_steps) ? props.relearning_steps : default_relearning_steps;
  const enable_short_term = props?.enable_short_term ?? default_enable_short_term;
  const w = migrateParameters(
    props?.w,
    relearning_steps.length,
    enable_short_term
  );
  return {
    request_retention: props?.request_retention || default_request_retention,
    maximum_interval: props?.maximum_interval || default_maximum_interval,
    w,
    enable_fuzz: props?.enable_fuzz ?? default_enable_fuzz,
    enable_short_term,
    learning_steps,
    relearning_steps
  };
};
function createEmptyCard(now, afterHandler) {
  const emptyCard = {
    due: now ? TypeConvert.time(now) : /* @__PURE__ */ new Date(),
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    reps: 0,
    lapses: 0,
    learning_steps: 0,
    state: State.New,
    last_review: void 0
  };
  if (afterHandler && typeof afterHandler === "function") {
    return afterHandler(emptyCard);
  } else {
    return emptyCard;
  }
}

const computeDecayFactor = (decayOrParams) => {
  const decay = typeof decayOrParams === "number" ? -decayOrParams : -decayOrParams[20];
  const factor = Math.exp(Math.pow(decay, -1) * Math.log(0.9)) - 1;
  return { decay, factor: +factor.toFixed(8) };
};
function forgetting_curve(decayOrParams, elapsed_days, stability) {
  const { decay, factor } = computeDecayFactor(decayOrParams);
  return +Math.pow(1 + factor * elapsed_days / stability, decay).toFixed(8);
}
class FSRSAlgorithm {
  param;
  intervalModifier;
  _seed;
  constructor(params) {
    this.param = new Proxy(
      generatorParameters(params),
      this.params_handler_proxy()
    );
    this.intervalModifier = this.calculate_interval_modifier(
      this.param.request_retention
    );
    this.forgetting_curve = forgetting_curve.bind(this, this.param.w);
  }
  get interval_modifier() {
    return this.intervalModifier;
  }
  set seed(seed) {
    this._seed = seed;
  }
  /**
   * @see https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm#fsrs-5
   *
   * The formula used is: $$I(r,s) = (r^{\frac{1}{DECAY}} - 1) / FACTOR \times s$$
   * @param request_retention 0<request_retention<=1,Requested retention rate
   * @throws {Error} Requested retention rate should be in the range (0,1]
   */
  calculate_interval_modifier(request_retention) {
    if (request_retention <= 0 || request_retention > 1) {
      throw new Error("Requested retention rate should be in the range (0,1]");
    }
    const { decay, factor } = computeDecayFactor(this.param.w);
    return +((Math.pow(request_retention, 1 / decay) - 1) / factor).toFixed(8);
  }
  /**
   * Get the parameters of the algorithm.
   */
  get parameters() {
    return this.param;
  }
  /**
   * Set the parameters of the algorithm.
   * @param params Partial<FSRSParameters>
   */
  set parameters(params) {
    this.update_parameters(params);
  }
  params_handler_proxy() {
    const _this = this;
    return {
      set: function(target, prop, value) {
        if (prop === "request_retention" && Number.isFinite(value)) {
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(value)
          );
        } else if (prop === "w") {
          value = migrateParameters(
            value,
            target.relearning_steps.length,
            target.enable_short_term
          );
          _this.forgetting_curve = forgetting_curve.bind(this, value);
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(target.request_retention)
          );
        }
        Reflect.set(target, prop, value);
        return true;
      }
    };
  }
  update_parameters(params) {
    const _params = generatorParameters(params);
    for (const key in _params) {
      const paramKey = key;
      this.param[paramKey] = _params[paramKey];
    }
  }
  /**
     * The formula used is :
     * $$ S_0(G) = w_{G-1}$$
     * $$S_0 = \max \lbrace S_0,0.1\rbrace $$
  
     * @param g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
     * @return Stability (interval when R=90%)
     */
  init_stability(g) {
    return Math.max(this.param.w[g - 1], 0.1);
  }
  /**
   * The formula used is :
   * $$D_0(G) = w_4 - e^{(G-1) \cdot w_5} + 1 $$
   * $$D_0 = \min \lbrace \max \lbrace D_0(G),1 \rbrace,10 \rbrace$$
   * where the $$D_0(1)=w_4$$ when the first rating is good.
   *
   * @param {Grade} g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
   * @return {number} Difficulty $$D \in [1,10]$$
   */
  init_difficulty(g) {
    const d = this.param.w[4] - Math.exp((g - 1) * this.param.w[5]) + 1;
    return +d.toFixed(8);
  }
  /**
   * If fuzzing is disabled or ivl is less than 2.5, it returns the original interval.
   * @param {number} ivl - The interval to be fuzzed.
   * @param {number} elapsed_days t days since the last review
   * @return {number} - The fuzzed interval.
   **/
  apply_fuzz(ivl, elapsed_days) {
    if (!this.param.enable_fuzz || ivl < 2.5) return Math.round(ivl);
    const generator = alea(this._seed);
    const fuzz_factor = generator();
    const { min_ivl, max_ivl } = get_fuzz_range(
      ivl,
      elapsed_days,
      this.param.maximum_interval
    );
    return Math.floor(fuzz_factor * (max_ivl - min_ivl + 1) + min_ivl);
  }
  /**
   *   @see The formula used is : {@link FSRSAlgorithm.calculate_interval_modifier}
   *   @param {number} s - Stability (interval when R=90%)
   *   @param {number} elapsed_days t days since the last review
   */
  next_interval(s, elapsed_days) {
    const newInterval = Math.min(
      Math.max(1, Math.round(s * this.intervalModifier)),
      this.param.maximum_interval
    );
    return this.apply_fuzz(newInterval, elapsed_days);
  }
  /**
   * @see https://github.com/open-spaced-repetition/fsrs4anki/issues/697
   */
  linear_damping(delta_d, old_d) {
    return +(delta_d * (10 - old_d) / 9).toFixed(8);
  }
  /**
   * The formula used is :
   * $$\text{delta}_d = -w_6 \cdot (g - 3)$$
   * $$\text{next}_d = D + \text{linear damping}(\text{delta}_d , D)$$
   * $$D^\prime(D,R) = w_7 \cdot D_0(4) +(1 - w_7) \cdot \text{next}_d$$
   * @param {number} d Difficulty $$D \in [1,10]$$
   * @param {Grade} g Grade (rating at Anki) [1.again,2.hard,3.good,4.easy]
   * @return {number} $$\text{next}_D$$
   */
  next_difficulty(d, g) {
    const delta_d = -this.param.w[6] * (g - 3);
    const next_d = d + this.linear_damping(delta_d, d);
    return clamp(
      this.mean_reversion(this.init_difficulty(Rating.Easy), next_d),
      1,
      10
    );
  }
  /**
   * The formula used is :
   * $$w_7 \cdot \text{init} +(1 - w_7) \cdot \text{current}$$
   * @param {number} init $$w_2 : D_0(3) = w_2 + (R-2) \cdot w_3= w_2$$
   * @param {number} current $$D - w_6 \cdot (R - 2)$$
   * @return {number} difficulty
   */
  mean_reversion(init, current) {
    return +(this.param.w[7] * init + (1 - this.param.w[7]) * current).toFixed(
      8
    );
  }
  /**
   * The formula used is :
   * $$S^\prime_r(D,S,R,G) = S\cdot(e^{w_8}\cdot (11-D)\cdot S^{-w_9}\cdot(e^{w_{10}\cdot(1-R)}-1)\cdot w_{15}(\text{if} G=2) \cdot w_{16}(\text{if} G=4)+1)$$
   * @param {number} d Difficulty D \in [1,10]
   * @param {number} s Stability (interval when R=90%)
   * @param {number} r Retrievability (probability of recall)
   * @param {Grade} g Grade (Rating[0.again,1.hard,2.good,3.easy])
   * @return {number} S^\prime_r new stability after recall
   */
  next_recall_stability(d, s, r, g) {
    const hard_penalty = Rating.Hard === g ? this.param.w[15] : 1;
    const easy_bound = Rating.Easy === g ? this.param.w[16] : 1;
    return +clamp(
      s * (1 + Math.exp(this.param.w[8]) * (11 - d) * Math.pow(s, -this.param.w[9]) * (Math.exp((1 - r) * this.param.w[10]) - 1) * hard_penalty * easy_bound),
      S_MIN,
      36500
    ).toFixed(8);
  }
  /**
   * The formula used is :
   * $$S^\prime_f(D,S,R) = w_{11}\cdot D^{-w_{12}}\cdot ((S+1)^{w_{13}}-1) \cdot e^{w_{14}\cdot(1-R)}$$
   * enable_short_term = true : $$S^\prime_f \in \min \lbrace \max \lbrace S^\prime_f,0.01\rbrace, \frac{S}{e^{w_{17} \cdot w_{18}}} \rbrace$$
   * enable_short_term = false : $$S^\prime_f \in \min \lbrace \max \lbrace S^\prime_f,0.01\rbrace, S \rbrace$$
   * @param {number} d Difficulty D \in [1,10]
   * @param {number} s Stability (interval when R=90%)
   * @param {number} r Retrievability (probability of recall)
   * @return {number} S^\prime_f new stability after forgetting
   */
  next_forget_stability(d, s, r) {
    return +clamp(
      this.param.w[11] * Math.pow(d, -this.param.w[12]) * (Math.pow(s + 1, this.param.w[13]) - 1) * Math.exp((1 - r) * this.param.w[14]),
      S_MIN,
      36500
    ).toFixed(8);
  }
  /**
   * The formula used is :
   * $$S^\prime_s(S,G) = S \cdot e^{w_{17} \cdot (G-3+w_{18})}$$
   * @param {number} s Stability (interval when R=90%)
   * @param {Grade} g Grade (Rating[0.again,1.hard,2.good,3.easy])
   */
  next_short_term_stability(s, g) {
    const sinc = Math.pow(s, -this.param.w[19]) * Math.exp(this.param.w[17] * (g - 3 + this.param.w[18]));
    const maskedSinc = g >= 3 ? Math.max(sinc, 1) : sinc;
    return +clamp(s * maskedSinc, S_MIN, 36500).toFixed(8);
  }
  /**
   * The formula used is :
   * $$R(t,S) = (1 + \text{FACTOR} \times \frac{t}{9 \cdot S})^{\text{DECAY}}$$
   * @param {number} elapsed_days t days since the last review
   * @param {number} stability Stability (interval when R=90%)
   * @return {number} r Retrievability (probability of recall)
   */
  forgetting_curve;
  /**
   * Calculates the next state of memory based on the current state, time elapsed, and grade.
   *
   * @param memory_state - The current state of memory, which can be null.
   * @param t - The time elapsed since the last review.
   * @param {Rating} g Grade (Rating[0.Manual,1.Again,2.Hard,3.Good,4.Easy])
   * @returns The next state of memory with updated difficulty and stability.
   */
  next_state(memory_state, t, g) {
    const { difficulty: d, stability: s } = memory_state ?? {
      difficulty: 0,
      stability: 0
    };
    if (t < 0) {
      throw new Error(`Invalid delta_t "${t}"`);
    }
    if (g < 0 || g > 4) {
      throw new Error(`Invalid grade "${g}"`);
    }
    if (d === 0 && s === 0) {
      return {
        difficulty: clamp(this.init_difficulty(g), 1, 10),
        stability: this.init_stability(g)
      };
    }
    if (g === 0) {
      return {
        difficulty: d,
        stability: s
      };
    }
    if (d < 1 || s < S_MIN) {
      throw new Error(
        `Invalid memory state { difficulty: ${d}, stability: ${s} }`
      );
    }
    const r = this.forgetting_curve(t, s);
    const s_after_success = this.next_recall_stability(d, s, r, g);
    const s_after_fail = this.next_forget_stability(d, s, r);
    const s_after_short_term = this.next_short_term_stability(s, g);
    let new_s = s_after_success;
    if (g === 1) {
      let [w_17, w_18] = [0, 0];
      if (this.param.enable_short_term) {
        w_17 = this.param.w[17];
        w_18 = this.param.w[18];
      }
      const next_s_min = s / Math.exp(w_17 * w_18);
      new_s = clamp(+next_s_min.toFixed(8), S_MIN, s_after_fail);
    }
    if (t === 0 && this.param.enable_short_term) {
      new_s = s_after_short_term;
    }
    const new_d = this.next_difficulty(d, g);
    return { difficulty: new_d, stability: new_s };
  }
}

class BasicScheduler extends AbstractScheduler {
  learningStepsStrategy;
  constructor(card, now, algorithm, strategies) {
    super(card, now, algorithm, strategies);
    let learningStepStrategy = BasicLearningStepsStrategy;
    if (this.strategies) {
      const custom_strategy = this.strategies.get(StrategyMode.LEARNING_STEPS);
      if (custom_strategy) {
        learningStepStrategy = custom_strategy;
      }
    }
    this.learningStepsStrategy = learningStepStrategy;
  }
  getLearningInfo(card, grade) {
    const parameters = this.algorithm.parameters;
    card.learning_steps = card.learning_steps || 0;
    const steps_strategy = this.learningStepsStrategy(
      parameters,
      card.state,
      // In the original learning steps setup (Again = 5m, Hard = 10m, Good = FSRS),
      // not adding 1 can cause slight variations in the memory state’s ds.
      this.current.state === State.Learning && grade !== Rating.Again && grade !== Rating.Hard ? card.learning_steps + 1 : card.learning_steps
    );
    const scheduled_minutes = Math.max(
      0,
      steps_strategy[grade]?.scheduled_minutes ?? 0
    );
    const next_steps = Math.max(0, steps_strategy[grade]?.next_step ?? 0);
    return {
      scheduled_minutes,
      next_steps
    };
  }
  /**
   * @description This function applies the learning steps based on the current card's state and grade.
   */
  applyLearningSteps(nextCard, grade, to_state) {
    const { scheduled_minutes, next_steps } = this.getLearningInfo(
      this.current,
      grade
    );
    if (scheduled_minutes > 0 && scheduled_minutes < 1440) {
      nextCard.learning_steps = next_steps;
      nextCard.scheduled_days = 0;
      nextCard.state = to_state;
      nextCard.due = date_scheduler(
        this.review_time,
        Math.round(scheduled_minutes),
        false
        /** true:days false: minute */
      );
    } else {
      nextCard.state = State.Review;
      if (scheduled_minutes >= 1440) {
        nextCard.learning_steps = next_steps;
        nextCard.due = date_scheduler(
          this.review_time,
          Math.round(scheduled_minutes),
          false
          /** true:days false: minute */
        );
        nextCard.scheduled_days = Math.floor(scheduled_minutes / 1440);
      } else {
        nextCard.learning_steps = 0;
        const interval = this.algorithm.next_interval(
          nextCard.stability,
          this.elapsed_days
        );
        nextCard.scheduled_days = interval;
        nextCard.due = date_scheduler(this.review_time, interval, true);
      }
    }
  }
  newState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const next = TypeConvert.card(this.current);
    next.difficulty = clamp(this.algorithm.init_difficulty(grade), 1, 10);
    next.stability = this.algorithm.init_stability(grade);
    this.applyLearningSteps(next, grade, State.Learning);
    const item = {
      card: next,
      log: this.buildLog(grade)
    };
    this.next.set(grade, item);
    return item;
  }
  learningState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const { state, difficulty, stability } = this.last;
    const next = TypeConvert.card(this.current);
    next.difficulty = this.algorithm.next_difficulty(difficulty, grade);
    next.stability = this.algorithm.next_short_term_stability(stability, grade);
    this.applyLearningSteps(
      next,
      grade,
      state
      /** Learning or Relearning */
    );
    const item = {
      card: next,
      log: this.buildLog(grade)
    };
    this.next.set(grade, item);
    return item;
  }
  reviewState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const interval = this.elapsed_days;
    const { difficulty, stability } = this.last;
    const retrievability = this.algorithm.forgetting_curve(interval, stability);
    const next_again = TypeConvert.card(this.current);
    const next_hard = TypeConvert.card(this.current);
    const next_good = TypeConvert.card(this.current);
    const next_easy = TypeConvert.card(this.current);
    this.next_ds(
      next_again,
      next_hard,
      next_good,
      next_easy,
      difficulty,
      stability,
      retrievability
    );
    this.next_interval(next_hard, next_good, next_easy, interval);
    this.next_state(next_hard, next_good, next_easy);
    this.applyLearningSteps(next_again, Rating.Again, State.Relearning);
    next_again.lapses += 1;
    const item_again = {
      card: next_again,
      log: this.buildLog(Rating.Again)
    };
    const item_hard = {
      card: next_hard,
      log: super.buildLog(Rating.Hard)
    };
    const item_good = {
      card: next_good,
      log: super.buildLog(Rating.Good)
    };
    const item_easy = {
      card: next_easy,
      log: super.buildLog(Rating.Easy)
    };
    this.next.set(Rating.Again, item_again);
    this.next.set(Rating.Hard, item_hard);
    this.next.set(Rating.Good, item_good);
    this.next.set(Rating.Easy, item_easy);
    return this.next.get(grade);
  }
  /**
   * Review next_ds
   */
  next_ds(next_again, next_hard, next_good, next_easy, difficulty, stability, retrievability) {
    next_again.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Again
    );
    const nextSMin = stability / Math.exp(
      this.algorithm.parameters.w[17] * this.algorithm.parameters.w[18]
    );
    const s_after_fail = this.algorithm.next_forget_stability(
      difficulty,
      stability,
      retrievability
    );
    next_again.stability = clamp(+nextSMin.toFixed(8), S_MIN, s_after_fail);
    next_hard.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Hard
    );
    next_hard.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Hard
    );
    next_good.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Good
    );
    next_good.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Good
    );
    next_easy.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Easy
    );
    next_easy.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Easy
    );
  }
  /**
   * Review next_interval
   */
  next_interval(next_hard, next_good, next_easy, interval) {
    let hard_interval, good_interval;
    hard_interval = this.algorithm.next_interval(next_hard.stability, interval);
    good_interval = this.algorithm.next_interval(next_good.stability, interval);
    hard_interval = Math.min(hard_interval, good_interval);
    good_interval = Math.max(good_interval, hard_interval + 1);
    const easy_interval = Math.max(
      this.algorithm.next_interval(next_easy.stability, interval),
      good_interval + 1
    );
    next_hard.scheduled_days = hard_interval;
    next_hard.due = date_scheduler(this.review_time, hard_interval, true);
    next_good.scheduled_days = good_interval;
    next_good.due = date_scheduler(this.review_time, good_interval, true);
    next_easy.scheduled_days = easy_interval;
    next_easy.due = date_scheduler(this.review_time, easy_interval, true);
  }
  /**
   * Review next_state
   */
  next_state(next_hard, next_good, next_easy) {
    next_hard.state = State.Review;
    next_hard.learning_steps = 0;
    next_good.state = State.Review;
    next_good.learning_steps = 0;
    next_easy.state = State.Review;
    next_easy.learning_steps = 0;
  }
}

class LongTermScheduler extends AbstractScheduler {
  newState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    this.current.scheduled_days = 0;
    this.current.elapsed_days = 0;
    const next_again = TypeConvert.card(this.current);
    const next_hard = TypeConvert.card(this.current);
    const next_good = TypeConvert.card(this.current);
    const next_easy = TypeConvert.card(this.current);
    this.init_ds(next_again, next_hard, next_good, next_easy);
    const first_interval = 0;
    this.next_interval(
      next_again,
      next_hard,
      next_good,
      next_easy,
      first_interval
    );
    this.next_state(next_again, next_hard, next_good, next_easy);
    this.update_next(next_again, next_hard, next_good, next_easy);
    return this.next.get(grade);
  }
  init_ds(next_again, next_hard, next_good, next_easy) {
    next_again.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Again),
      1,
      10
    );
    next_again.stability = this.algorithm.init_stability(Rating.Again);
    next_hard.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Hard),
      1,
      10
    );
    next_hard.stability = this.algorithm.init_stability(Rating.Hard);
    next_good.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Good),
      1,
      10
    );
    next_good.stability = this.algorithm.init_stability(Rating.Good);
    next_easy.difficulty = clamp(
      this.algorithm.init_difficulty(Rating.Easy),
      1,
      10
    );
    next_easy.stability = this.algorithm.init_stability(Rating.Easy);
  }
  /**
   * @see https://github.com/open-spaced-repetition/ts-fsrs/issues/98#issuecomment-2241923194
   */
  learningState(grade) {
    return this.reviewState(grade);
  }
  reviewState(grade) {
    const exist = this.next.get(grade);
    if (exist) {
      return exist;
    }
    const interval = this.elapsed_days;
    const { difficulty, stability } = this.last;
    const retrievability = this.algorithm.forgetting_curve(interval, stability);
    const next_again = TypeConvert.card(this.current);
    const next_hard = TypeConvert.card(this.current);
    const next_good = TypeConvert.card(this.current);
    const next_easy = TypeConvert.card(this.current);
    this.next_ds(
      next_again,
      next_hard,
      next_good,
      next_easy,
      difficulty,
      stability,
      retrievability
    );
    this.next_interval(next_again, next_hard, next_good, next_easy, interval);
    this.next_state(next_again, next_hard, next_good, next_easy);
    next_again.lapses += 1;
    this.update_next(next_again, next_hard, next_good, next_easy);
    return this.next.get(grade);
  }
  /**
   * Review next_ds
   */
  next_ds(next_again, next_hard, next_good, next_easy, difficulty, stability, retrievability) {
    next_again.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Again
    );
    const s_after_fail = this.algorithm.next_forget_stability(
      difficulty,
      stability,
      retrievability
    );
    next_again.stability = clamp(stability, S_MIN, s_after_fail);
    next_hard.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Hard
    );
    next_hard.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Hard
    );
    next_good.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Good
    );
    next_good.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Good
    );
    next_easy.difficulty = this.algorithm.next_difficulty(
      difficulty,
      Rating.Easy
    );
    next_easy.stability = this.algorithm.next_recall_stability(
      difficulty,
      stability,
      retrievability,
      Rating.Easy
    );
  }
  /**
   * Review/New next_interval
   */
  next_interval(next_again, next_hard, next_good, next_easy, interval) {
    let again_interval, hard_interval, good_interval, easy_interval;
    again_interval = this.algorithm.next_interval(
      next_again.stability,
      interval
    );
    hard_interval = this.algorithm.next_interval(next_hard.stability, interval);
    good_interval = this.algorithm.next_interval(next_good.stability, interval);
    easy_interval = this.algorithm.next_interval(next_easy.stability, interval);
    again_interval = Math.min(again_interval, hard_interval);
    hard_interval = Math.max(hard_interval, again_interval + 1);
    good_interval = Math.max(good_interval, hard_interval + 1);
    easy_interval = Math.max(easy_interval, good_interval + 1);
    next_again.scheduled_days = again_interval;
    next_again.due = date_scheduler(this.review_time, again_interval, true);
    next_hard.scheduled_days = hard_interval;
    next_hard.due = date_scheduler(this.review_time, hard_interval, true);
    next_good.scheduled_days = good_interval;
    next_good.due = date_scheduler(this.review_time, good_interval, true);
    next_easy.scheduled_days = easy_interval;
    next_easy.due = date_scheduler(this.review_time, easy_interval, true);
  }
  /**
   * Review/New next_state
   */
  next_state(next_again, next_hard, next_good, next_easy) {
    next_again.state = State.Review;
    next_again.learning_steps = 0;
    next_hard.state = State.Review;
    next_hard.learning_steps = 0;
    next_good.state = State.Review;
    next_good.learning_steps = 0;
    next_easy.state = State.Review;
    next_easy.learning_steps = 0;
  }
  update_next(next_again, next_hard, next_good, next_easy) {
    const item_again = {
      card: next_again,
      log: this.buildLog(Rating.Again)
    };
    const item_hard = {
      card: next_hard,
      log: super.buildLog(Rating.Hard)
    };
    const item_good = {
      card: next_good,
      log: super.buildLog(Rating.Good)
    };
    const item_easy = {
      card: next_easy,
      log: super.buildLog(Rating.Easy)
    };
    this.next.set(Rating.Again, item_again);
    this.next.set(Rating.Hard, item_hard);
    this.next.set(Rating.Good, item_good);
    this.next.set(Rating.Easy, item_easy);
  }
}

class Reschedule {
  fsrs;
  /**
   * Creates an instance of the `Reschedule` class.
   * @param fsrs - An instance of the FSRS class used for scheduling.
   */
  constructor(fsrs) {
    this.fsrs = fsrs;
  }
  /**
   * Replays a review for a card and determines the next review date based on the given rating.
   * @param card - The card being reviewed.
   * @param reviewed - The date the card was reviewed.
   * @param rating - The grade given to the card during the review.
   * @returns A `RecordLogItem` containing the updated card and review log.
   */
  replay(card, reviewed, rating) {
    return this.fsrs.next(card, reviewed, rating);
  }
  /**
   * Processes a manual review for a card, allowing for custom state, stability, difficulty, and due date.
   * @param card - The card being reviewed.
   * @param state - The state of the card after the review.
   * @param reviewed - The date the card was reviewed.
   * @param elapsed_days - The number of days since the last review.
   * @param stability - (Optional) The stability of the card.
   * @param difficulty - (Optional) The difficulty of the card.
   * @param due - (Optional) The due date for the next review.
   * @returns A `RecordLogItem` containing the updated card and review log.
   * @throws Will throw an error if the state or due date is not provided when required.
   */
  handleManualRating(card, state, reviewed, elapsed_days, stability, difficulty, due) {
    if (typeof state === "undefined") {
      throw new Error("reschedule: state is required for manual rating");
    }
    let log;
    let next_card;
    if (state === State.New) {
      log = {
        rating: Rating.Manual,
        state,
        due: due ?? reviewed,
        stability: card.stability,
        difficulty: card.difficulty,
        elapsed_days,
        last_elapsed_days: card.elapsed_days,
        scheduled_days: card.scheduled_days,
        learning_steps: card.learning_steps,
        review: reviewed
      };
      next_card = createEmptyCard(reviewed);
      next_card.last_review = reviewed;
    } else {
      if (typeof due === "undefined") {
        throw new Error("reschedule: due is required for manual rating");
      }
      const scheduled_days = date_diff(due, reviewed, "days");
      log = {
        rating: Rating.Manual,
        state: card.state,
        due: card.last_review || card.due,
        stability: card.stability,
        difficulty: card.difficulty,
        elapsed_days,
        last_elapsed_days: card.elapsed_days,
        scheduled_days: card.scheduled_days,
        learning_steps: card.learning_steps,
        review: reviewed
      };
      next_card = {
        ...card,
        state,
        due,
        last_review: reviewed,
        stability: stability || card.stability,
        difficulty: difficulty || card.difficulty,
        elapsed_days,
        scheduled_days,
        reps: card.reps + 1
      };
    }
    return { card: next_card, log };
  }
  /**
   * Reschedules a card based on its review history.
   *
   * @param current_card - The card to be rescheduled.
   * @param reviews - An array of review history objects.
   * @returns An array of record log items representing the rescheduling process.
   */
  reschedule(current_card, reviews) {
    const collections = [];
    let cur_card = createEmptyCard(current_card.due);
    for (const review of reviews) {
      let item;
      review.review = TypeConvert.time(review.review);
      if (review.rating === Rating.Manual) {
        let interval = 0;
        if (cur_card.state !== State.New && cur_card.last_review) {
          interval = date_diff(review.review, cur_card.last_review, "days");
        }
        item = this.handleManualRating(
          cur_card,
          review.state,
          review.review,
          interval,
          review.stability,
          review.difficulty,
          review.due ? TypeConvert.time(review.due) : void 0
        );
      } else {
        item = this.replay(cur_card, review.review, review.rating);
      }
      collections.push(item);
      cur_card = item.card;
    }
    return collections;
  }
  calculateManualRecord(current_card, now, record_log_item, update_memory) {
    if (!record_log_item) {
      return null;
    }
    const { card: reschedule_card, log } = record_log_item;
    const cur_card = TypeConvert.card(current_card);
    if (cur_card.due.getTime() === reschedule_card.due.getTime()) {
      return null;
    }
    cur_card.scheduled_days = date_diff(
      reschedule_card.due,
      cur_card.due,
      "days"
    );
    return this.handleManualRating(
      cur_card,
      reschedule_card.state,
      TypeConvert.time(now),
      log.elapsed_days,
      update_memory ? reschedule_card.stability : void 0,
      update_memory ? reschedule_card.difficulty : void 0,
      reschedule_card.due
    );
  }
}

class FSRS extends FSRSAlgorithm {
  strategyHandler = /* @__PURE__ */ new Map();
  Scheduler;
  constructor(param) {
    super(param);
    const { enable_short_term } = this.parameters;
    this.Scheduler = enable_short_term ? BasicScheduler : LongTermScheduler;
  }
  params_handler_proxy() {
    const _this = this;
    return {
      set: function(target, prop, value) {
        if (prop === "request_retention" && Number.isFinite(value)) {
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(value)
          );
        } else if (prop === "enable_short_term") {
          _this.Scheduler = value === true ? BasicScheduler : LongTermScheduler;
        } else if (prop === "w") {
          value = migrateParameters(
            value,
            target.relearning_steps.length,
            target.enable_short_term
          );
          _this.forgetting_curve = forgetting_curve.bind(this, value);
          _this.intervalModifier = _this.calculate_interval_modifier(
            Number(target.request_retention)
          );
        }
        Reflect.set(target, prop, value);
        return true;
      }
    };
  }
  useStrategy(mode, handler) {
    this.strategyHandler.set(mode, handler);
    return this;
  }
  clearStrategy(mode) {
    if (mode) {
      this.strategyHandler.delete(mode);
    } else {
      this.strategyHandler.clear();
    }
    return this;
  }
  getScheduler(card, now) {
    const schedulerStrategy = this.strategyHandler.get(
      StrategyMode.SCHEDULER
    );
    const Scheduler = schedulerStrategy || this.Scheduler;
    const instance = new Scheduler(card, now, this, this.strategyHandler);
    return instance;
  }
  /**
   * Display the collection of cards and logs for the four scenarios after scheduling the card at the current time.
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const card: Card = createEmptyCard(new Date());
   * const f = fsrs();
   * const recordLog = f.repeat(card, new Date());
   * ```
   * @example
   * ```typescript
   * interface RevLogUnchecked
   *   extends Omit<ReviewLog, "due" | "review" | "state" | "rating"> {
   *   cid: string;
   *   due: Date | number;
   *   state: StateType;
   *   review: Date | number;
   *   rating: RatingType;
   * }
   *
   * interface RepeatRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked;
   * }
   *
   * function repeatAfterHandler(recordLog: RecordLog) {
   *     const record: { [key in Grade]: RepeatRecordLog } = {} as {
   *       [key in Grade]: RepeatRecordLog;
   *     };
   *     for (const grade of Grades) {
   *       record[grade] = {
   *         card: {
   *           ...(recordLog[grade].card as Card & { cid: string }),
   *           due: recordLog[grade].card.due.getTime(),
   *           state: State[recordLog[grade].card.state] as StateType,
   *           last_review: recordLog[grade].card.last_review
   *             ? recordLog[grade].card.last_review!.getTime()
   *             : null,
   *         },
   *         log: {
   *           ...recordLog[grade].log,
   *           cid: (recordLog[grade].card as Card & { cid: string }).cid,
   *           due: recordLog[grade].log.due.getTime(),
   *           review: recordLog[grade].log.review.getTime(),
   *           state: State[recordLog[grade].log.state] as StateType,
   *           rating: Rating[recordLog[grade].log.rating] as RatingType,
   *         },
   *       };
   *     }
   *     return record;
   * }
   * const card: Card = createEmptyCard(new Date(), cardAfterHandler); //see method:  createEmptyCard
   * const f = fsrs();
   * const recordLog = f.repeat(card, new Date(), repeatAfterHandler);
   * ```
   */
  repeat(card, now, afterHandler) {
    const instance = this.getScheduler(card, now);
    const recordLog = instance.preview();
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(recordLog);
    } else {
      return recordLog;
    }
  }
  /**
   * Display the collection of cards and logs for the card scheduled at the current time, after applying a specific grade rating.
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param grade Rating of the review (Again, Hard, Good, Easy)
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const card: Card = createEmptyCard(new Date());
   * const f = fsrs();
   * const recordLogItem = f.next(card, new Date(), Rating.Again);
   * ```
   * @example
   * ```typescript
   * interface RevLogUnchecked
   *   extends Omit<ReviewLog, "due" | "review" | "state" | "rating"> {
   *   cid: string;
   *   due: Date | number;
   *   state: StateType;
   *   review: Date | number;
   *   rating: RatingType;
   * }
   *
   * interface NextRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked;
   * }
   *
  function nextAfterHandler(recordLogItem: RecordLogItem) {
    const recordItem = {
      card: {
        ...(recordLogItem.card as Card & { cid: string }),
        due: recordLogItem.card.due.getTime(),
        state: State[recordLogItem.card.state] as StateType,
        last_review: recordLogItem.card.last_review
          ? recordLogItem.card.last_review!.getTime()
          : null,
      },
      log: {
        ...recordLogItem.log,
        cid: (recordLogItem.card as Card & { cid: string }).cid,
        due: recordLogItem.log.due.getTime(),
        review: recordLogItem.log.review.getTime(),
        state: State[recordLogItem.log.state] as StateType,
        rating: Rating[recordLogItem.log.rating] as RatingType,
      },
    };
    return recordItem
  }
   * const card: Card = createEmptyCard(new Date(), cardAfterHandler); //see method:  createEmptyCard
   * const f = fsrs();
   * const recordLogItem = f.repeat(card, new Date(), Rating.Again, nextAfterHandler);
   * ```
   */
  next(card, now, grade, afterHandler) {
    const instance = this.getScheduler(card, now);
    const g = TypeConvert.rating(grade);
    if (g === Rating.Manual) {
      throw new Error("Cannot review a manual rating");
    }
    const recordLogItem = instance.review(g);
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(recordLogItem);
    } else {
      return recordLogItem;
    }
  }
  /**
   * Get the retrievability of the card
   * @param card  Card to be processed
   * @param now  Current time or scheduled time
   * @param format  default:true , Convert the result to another type. (Optional)
   * @returns  The retrievability of the card,if format is true, the result is a string, otherwise it is a number
   */
  get_retrievability(card, now, format = true) {
    const processedCard = TypeConvert.card(card);
    now = now ? TypeConvert.time(now) : /* @__PURE__ */ new Date();
    const t = processedCard.state !== State.New ? Math.max(date_diff(now, processedCard.last_review, "days"), 0) : 0;
    const r = processedCard.state !== State.New ? this.forgetting_curve(t, +processedCard.stability.toFixed(8)) : 0;
    return format ? `${(r * 100).toFixed(2)}%` : r;
  }
  /**
   *
   * @param card Card to be processed
   * @param log last review log
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now);
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now);
   * const { card, log } = repeatFormAfterHandler[Rating.Hard];
   * const rollbackFromAfterHandler = f.rollback(card, log);
   * ```
   *
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now, cardAfterHandler);  //see method: createEmptyCard
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now, repeatAfterHandler); //see method: fsrs.repeat()
   * const { card, log } = repeatFormAfterHandler[Rating.Hard];
   * const rollbackFromAfterHandler = f.rollback(card, log, cardAfterHandler);
   * ```
   */
  rollback(card, log, afterHandler) {
    const processedCard = TypeConvert.card(card);
    const processedLog = TypeConvert.review_log(log);
    if (processedLog.rating === Rating.Manual) {
      throw new Error("Cannot rollback a manual rating");
    }
    let last_due;
    let last_review;
    let last_lapses;
    switch (processedLog.state) {
      case State.New:
        last_due = processedLog.due;
        last_review = void 0;
        last_lapses = 0;
        break;
      case State.Learning:
      case State.Relearning:
      case State.Review:
        last_due = processedLog.review;
        last_review = processedLog.due;
        last_lapses = processedCard.lapses - (processedLog.rating === Rating.Again && processedLog.state === State.Review ? 1 : 0);
        break;
    }
    const prevCard = {
      ...processedCard,
      due: last_due,
      stability: processedLog.stability,
      difficulty: processedLog.difficulty,
      elapsed_days: processedLog.last_elapsed_days,
      scheduled_days: processedLog.scheduled_days,
      reps: Math.max(0, processedCard.reps - 1),
      lapses: Math.max(0, last_lapses),
      learning_steps: processedLog.learning_steps,
      state: processedLog.state,
      last_review
    };
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(prevCard);
    } else {
      return prevCard;
    }
  }
  /**
   *
   * @param card Card to be processed
   * @param now Current time or scheduled time
   * @param reset_count Should the review count information(reps,lapses) be reset. (Optional)
   * @param afterHandler Convert the result to another type. (Optional)
   * @example
   * ```typescript
   * const now = new Date();
   * const f = fsrs();
   * const emptyCard = createEmptyCard(now);
   * const scheduling_cards = f.repeat(emptyCard, now);
   * const { card, log } = scheduling_cards[Rating.Hard];
   * const forgetCard = f.forget(card, new Date(), true);
   * ```
   *
   * @example
   * ```typescript
   * interface RepeatRecordLog {
   *   card: CardUnChecked; //see method: createEmptyCard
   *   log: RevLogUnchecked; //see method: fsrs.repeat()
   * }
   *
   * function forgetAfterHandler(recordLogItem: RecordLogItem): RepeatRecordLog {
   *     return {
   *       card: {
   *         ...(recordLogItem.card as Card & { cid: string }),
   *         due: recordLogItem.card.due.getTime(),
   *         state: State[recordLogItem.card.state] as StateType,
   *         last_review: recordLogItem.card.last_review
   *           ? recordLogItem.card.last_review!.getTime()
   *           : null,
   *       },
   *       log: {
   *         ...recordLogItem.log,
   *         cid: (recordLogItem.card as Card & { cid: string }).cid,
   *         due: recordLogItem.log.due.getTime(),
   *         review: recordLogItem.log.review.getTime(),
   *         state: State[recordLogItem.log.state] as StateType,
   *         rating: Rating[recordLogItem.log.rating] as RatingType,
   *       },
   *     };
   * }
   * const now = new Date();
   * const f = fsrs();
   * const emptyCardFormAfterHandler = createEmptyCard(now, cardAfterHandler); //see method:  createEmptyCard
   * const repeatFormAfterHandler = f.repeat(emptyCardFormAfterHandler, now, repeatAfterHandler); //see method: fsrs.repeat()
   * const { card } = repeatFormAfterHandler[Rating.Hard];
   * const forgetFromAfterHandler = f.forget(card, date_scheduler(now, 1, true), false, forgetAfterHandler);
   * ```
   */
  forget(card, now, reset_count = false, afterHandler) {
    const processedCard = TypeConvert.card(card);
    now = TypeConvert.time(now);
    const scheduled_days = processedCard.state === State.New ? 0 : date_diff(now, processedCard.due, "days");
    const forget_log = {
      rating: Rating.Manual,
      state: processedCard.state,
      due: processedCard.due,
      stability: processedCard.stability,
      difficulty: processedCard.difficulty,
      elapsed_days: 0,
      last_elapsed_days: processedCard.elapsed_days,
      scheduled_days,
      learning_steps: processedCard.learning_steps,
      review: now
    };
    const forget_card = {
      ...processedCard,
      due: now,
      stability: 0,
      difficulty: 0,
      elapsed_days: 0,
      scheduled_days: 0,
      reps: reset_count ? 0 : processedCard.reps,
      lapses: reset_count ? 0 : processedCard.lapses,
      learning_steps: 0,
      state: State.New,
      last_review: processedCard.last_review
    };
    const recordLogItem = { card: forget_card, log: forget_log };
    if (afterHandler && typeof afterHandler === "function") {
      return afterHandler(recordLogItem);
    } else {
      return recordLogItem;
    }
  }
  /**
   * Reschedules the current card and returns the rescheduled collections and reschedule item.
   *
   * @template T - The type of the record log item.
   * @param {CardInput | Card} current_card - The current card to be rescheduled.
   * @param {Array<FSRSHistory>} reviews - The array of FSRSHistory objects representing the reviews.
   * @param {Partial<RescheduleOptions<T>>} options - The optional reschedule options.
   * @returns {IReschedule<T>} - The rescheduled collections and reschedule item.
   *
   * @example
   * ```typescript
   * const f = fsrs()
   * const grades: Grade[] = [Rating.Good, Rating.Good, Rating.Good, Rating.Good]
   * const reviews_at = [
   *   new Date(2024, 8, 13),
   *   new Date(2024, 8, 13),
   *   new Date(2024, 8, 17),
   *   new Date(2024, 8, 28),
   * ]
   *
   * const reviews: FSRSHistory[] = []
   * for (let i = 0; i < grades.length; i++) {
   *   reviews.push({
   *     rating: grades[i],
   *     review: reviews_at[i],
   *   })
   * }
   *
   * const results_short = scheduler.reschedule(
   *   createEmptyCard(),
   *   reviews,
   *   {
   *     skipManual: false,
   *   }
   * )
   * console.log(results_short)
   * ```
   */
  reschedule(current_card, reviews = [], options = {}) {
    const {
      recordLogHandler,
      reviewsOrderBy,
      skipManual = true,
      now = /* @__PURE__ */ new Date(),
      update_memory_state: updateMemoryState = false
    } = options;
    if (reviewsOrderBy && typeof reviewsOrderBy === "function") {
      reviews.sort(reviewsOrderBy);
    }
    if (skipManual) {
      reviews = reviews.filter((review) => review.rating !== Rating.Manual);
    }
    const rescheduleSvc = new Reschedule(this);
    const collections = rescheduleSvc.reschedule(
      options.first_card || createEmptyCard(),
      reviews
    );
    const len = collections.length;
    const cur_card = TypeConvert.card(current_card);
    const manual_item = rescheduleSvc.calculateManualRecord(
      cur_card,
      now,
      len ? collections[len - 1] : void 0,
      updateMemoryState
    );
    if (recordLogHandler && typeof recordLogHandler === "function") {
      return {
        collections: collections.map(recordLogHandler),
        reschedule_item: manual_item ? recordLogHandler(manual_item) : null
      };
    }
    return {
      collections,
      reschedule_item: manual_item
    };
  }
}
const fsrs = (params) => {
  return new FSRS(params || {});
};

return { createEmptyCard, fsrs, generatorParameters, Rating };
//# sourceMappingURL=index.mjs.map

  })();

  const __wordsG3 = (function () {
// 人教版 PEP 小学英语三年级上下册清洗词库（8 单元 135 词）
// 严格遵循小鱼书包·单词彩墨水枪数据契约

const UNITS = [
  {
    id: "g3s1-u1",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 1",
    title: "文具小城堡",
    icon: "✏️",
    themeColor: "#FF9F43",
    bossName: "瞌睡涂鸦怪",
    sticker: {
      id: "st-g3s1-u1",
      name: "文具小射手",
      icon: "✏️",
      desc: "收服文具城堡的彩墨小天才",
    },
    words: [
      {
        id: "g3s1-u1-ruler",
        unitId: "g3s1-u1",
        en: "ruler",
        zh: "尺子",
        phonetic: "/ˈruːlər/",
        emoji: "📏",
        syllables: ["ru", "ler"],
        tricky: "u",
        example: "I have a ruler.",
        exampleZh: "我有一把尺子。",
      },
      {
        id: "g3s1-u1-pencil",
        unitId: "g3s1-u1",
        en: "pencil",
        zh: "铅笔",
        phonetic: "/ˈpensl/",
        emoji: "✏️",
        syllables: ["pen", "cil"],
        tricky: "ci",
        example: "Show me your pencil.",
        exampleZh: "给我看看你的铅笔。",
      },
      {
        id: "g3s1-u1-eraser",
        unitId: "g3s1-u1",
        en: "eraser",
        zh: "橡皮",
        phonetic: "/ɪˈreɪsər/",
        emoji: "🧽",
        syllables: ["e", "ra", "ser"],
        tricky: "ra",
        example: "I have an eraser.",
        exampleZh: "我有一块橡皮。",
      },
      {
        id: "g3s1-u1-crayon",
        unitId: "g3s1-u1",
        en: "crayon",
        zh: "蜡笔",
        phonetic: "/ˈkreɪən/",
        emoji: "🖍️",
        syllables: ["cray", "on"],
        tricky: "ay",
        example: "Open your crayon box.",
        exampleZh: "打开你的蜡笔盒。",
      },
      {
        id: "g3s1-u1-bag",
        unitId: "g3s1-u1",
        en: "bag",
        zh: "书包",
        phonetic: "/bæɡ/",
        emoji: "🎒",
        syllables: ["b", "ag"],
        tricky: "a",
        example: "Carry your bag.",
        exampleZh: "背上你的书包。",
      },
      {
        id: "g3s1-u1-pen",
        unitId: "g3s1-u1",
        en: "pen",
        zh: "钢笔",
        phonetic: "/pen/",
        emoji: "🖊️",
        syllables: ["p", "en"],
        tricky: "e",
        example: "This is my pen.",
        exampleZh: "这是我的钢笔。",
      },
      {
        id: "g3s1-u1-pencil-box",
        unitId: "g3s1-u1",
        en: "pencil box",
        zh: "铅笔盒",
        phonetic: "/ˈpensl bɑːks/",
        emoji: "🗃️",
        syllables: ["pen", "cil", "box"],
        tricky: "ci",
        example: "Open your pencil box.",
        exampleZh: "打开你的铅笔盒。",
      },
      {
        id: "g3s1-u1-book",
        unitId: "g3s1-u1",
        en: "book",
        zh: "书",
        phonetic: "/bʊk/",
        emoji: "📖",
        syllables: ["b", "ook"],
        tricky: "oo",
        example: "Close your book.",
        exampleZh: "合上你的书。",
      },
      {
        id: "g3s1-u1-no",
        unitId: "g3s1-u1",
        en: "no",
        zh: "不；没有",
        phonetic: "/noʊ/",
        emoji: "🙅",
        syllables: ["n", "o"],
        tricky: "o",
        example: "No, thank you.",
        exampleZh: "不用了，谢谢你。",
      },
      {
        id: "g3s1-u1-your",
        unitId: "g3s1-u1",
        en: "your",
        zh: "你的；你们的",
        phonetic: "/jʊr/",
        emoji: "👉",
        syllables: ["y", "our"],
        tricky: "ou",
        example: "What is your name?",
        exampleZh: "你叫什么名字？",
      },
      {
        id: "g3s1-u1-red",
        unitId: "g3s1-u1",
        en: "red",
        zh: "红色",
        phonetic: "/red/",
        emoji: "🟥",
        syllables: ["r", "ed"],
        tricky: "e",
        example: "I see red.",
        exampleZh: "我看见红色。",
      },
      {
        id: "g3s1-u1-green",
        unitId: "g3s1-u1",
        en: "green",
        zh: "绿色",
        phonetic: "/ɡriːn/",
        emoji: "🟩",
        syllables: ["gr", "een"],
        tricky: "ee",
        example: "Show me green.",
        exampleZh: "给我看绿色。",
      },
      {
        id: "g3s1-u1-yellow",
        unitId: "g3s1-u1",
        en: "yellow",
        zh: "黄色",
        phonetic: "/ˈjeloʊ/",
        emoji: "🟨",
        syllables: ["yel", "low"],
        tricky: "ll",
        example: "I see a yellow duck.",
        exampleZh: "我看见一只黄色鸭子。",
      },
      {
        id: "g3s1-u1-blue",
        unitId: "g3s1-u1",
        en: "blue",
        zh: "蓝色",
        phonetic: "/bluː/",
        emoji: "🟦",
        syllables: ["bl", "ue"],
        tricky: "ue",
        example: "Colour it blue.",
        exampleZh: "把它涂成蓝色。",
      },
      {
        id: "g3s1-u1-black",
        unitId: "g3s1-u1",
        en: "black",
        zh: "黑色",
        phonetic: "/blæk/",
        emoji: "⬛",
        syllables: ["bl", "ack"],
        tricky: "ck",
        example: "My pen is black.",
        exampleZh: "我的钢笔是黑色的。",
      },
      {
        id: "g3s1-u1-brown",
        unitId: "g3s1-u1",
        en: "brown",
        zh: "棕色",
        phonetic: "/braʊn/",
        emoji: "🟫",
        syllables: ["br", "own"],
        tricky: "ow",
        example: "Colour the bear brown.",
        exampleZh: "把小熊涂成棕色。",
      },
    ],
  },
  {
    id: "g3s1-u2",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 2",
    title: "身体与校园",
    icon: "🏫",
    themeColor: "#54A0FF",
    bossName: "顽皮墨水团",
    sticker: {
      id: "st-g3s1-u2",
      name: "活力小达人",
      icon: "🏫",
      desc: "点亮身体密码的元气小射手",
    },
    words: [
      {
        id: "g3s1-u2-white",
        unitId: "g3s1-u2",
        en: "white",
        zh: "白色",
        phonetic: "/waɪt/",
        emoji: "⬜",
        syllables: ["wh", "ite"],
        tricky: "wh",
        example: "Touch the white cloud.",
        exampleZh: "摸摸白色的云朵。",
      },
      {
        id: "g3s1-u2-orange",
        unitId: "g3s1-u2",
        en: "orange",
        zh: "橙色",
        phonetic: "/ˈɔrɪndʒ/",
        emoji: "🟧",
        syllables: ["or", "ange"],
        tricky: "ge",
        example: "Colour the flower orange.",
        exampleZh: "把花涂成橙色。",
      },
      {
        id: "g3s1-u2-ok",
        unitId: "g3s1-u2",
        en: "OK",
        zh: "好；行",
        phonetic: "/ˌoʊˈkeɪ/",
        emoji: "👌",
        syllables: ["O", "K"],
        tricky: "K",
        example: "OK, let's go!",
        exampleZh: "好呀，我们走吧！",
      },
      {
        id: "g3s1-u2-mum",
        unitId: "g3s1-u2",
        en: "mum",
        zh: "妈妈",
        phonetic: "/mʌm/",
        emoji: "👩",
        syllables: ["m", "um"],
        tricky: "u",
        example: "Mum, this is Wu Binbin.",
        exampleZh: "妈妈，这是吴斌斌。",
      },
      {
        id: "g3s1-u2-face",
        unitId: "g3s1-u2",
        en: "face",
        zh: "脸",
        phonetic: "/feɪs/",
        emoji: "😊",
        syllables: ["f", "ace"],
        tricky: "ce",
        example: "Touch your face.",
        exampleZh: "摸摸你的脸。",
      },
      {
        id: "g3s1-u2-ear",
        unitId: "g3s1-u2",
        en: "ear",
        zh: "耳朵",
        phonetic: "/ɪr/",
        emoji: "👂",
        syllables: ["e", "ar"],
        tricky: "ea",
        example: "Touch your ear.",
        exampleZh: "摸摸你的耳朵。",
      },
      {
        id: "g3s1-u2-eye",
        unitId: "g3s1-u2",
        en: "eye",
        zh: "眼睛",
        phonetic: "/aɪ/",
        emoji: "👀",
        syllables: ["e", "ye"],
        tricky: "ye",
        example: "Close your eyes.",
        exampleZh: "闭上你的眼睛。",
      },
      {
        id: "g3s1-u2-nose",
        unitId: "g3s1-u2",
        en: "nose",
        zh: "鼻子",
        phonetic: "/noʊz/",
        emoji: "👃",
        syllables: ["n", "ose"],
        tricky: "se",
        example: "Touch your nose.",
        exampleZh: "摸摸你的鼻子。",
      },
      {
        id: "g3s1-u2-mouth",
        unitId: "g3s1-u2",
        en: "mouth",
        zh: "嘴巴",
        phonetic: "/maʊθ/",
        emoji: "👄",
        syllables: ["m", "outh"],
        tricky: "ou",
        example: "Open your mouth.",
        exampleZh: "张开你的嘴巴。",
      },
      {
        id: "g3s1-u2-arm",
        unitId: "g3s1-u2",
        en: "arm",
        zh: "手臂",
        phonetic: "/ɑːrm/",
        emoji: "💪",
        syllables: ["ar", "m"],
        tricky: "ar",
        example: "Wave your arms.",
        exampleZh: "挥挥你的手臂。",
      },
      {
        id: "g3s1-u2-hand",
        unitId: "g3s1-u2",
        en: "hand",
        zh: "手",
        phonetic: "/hænd/",
        emoji: "✋",
        syllables: ["h", "and"],
        tricky: "nd",
        example: "Clap your hands.",
        exampleZh: "拍拍你的手。",
      },
      {
        id: "g3s1-u2-head",
        unitId: "g3s1-u2",
        en: "head",
        zh: "头",
        phonetic: "/hed/",
        emoji: "🧒",
        syllables: ["h", "ead"],
        tricky: "ea",
        example: "Touch your head.",
        exampleZh: "摸摸你的头。",
      },
      {
        id: "g3s1-u2-body",
        unitId: "g3s1-u2",
        en: "body",
        zh: "身体",
        phonetic: "/ˈbɑːdi/",
        emoji: "🧍",
        syllables: ["bo", "dy"],
        tricky: "dy",
        example: "Shake your body.",
        exampleZh: "摇摇你的身体。",
      },
      {
        id: "g3s1-u2-leg",
        unitId: "g3s1-u2",
        en: "leg",
        zh: "腿",
        phonetic: "/leɡ/",
        emoji: "🦵",
        syllables: ["l", "eg"],
        tricky: "e",
        example: "Shake your legs.",
        exampleZh: "抖抖你的腿。",
      },
      {
        id: "g3s1-u2-foot",
        unitId: "g3s1-u2",
        en: "foot",
        zh: "脚",
        phonetic: "/fʊt/",
        emoji: "🦶",
        syllables: ["f", "oot"],
        tricky: "oo",
        example: "Stamp your foot.",
        exampleZh: "跺跺你的脚。",
      },
      {
        id: "g3s1-u2-school",
        unitId: "g3s1-u2",
        en: "school",
        zh: "学校",
        phonetic: "/skuːl/",
        emoji: "🏫",
        syllables: ["sch", "ool"],
        tricky: "ch",
        example: "Let's go to school!",
        exampleZh: "我们去上学吧！",
      },
    ],
  },
  {
    id: "g3s1-u3",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 3",
    title: "萌宠动物园",
    icon: "🐼",
    themeColor: "#2ED573",
    bossName: "贪吃墨水熊",
    sticker: {
      id: "st-g3s1-u3",
      name: "萌宠饲养员",
      icon: "🐼",
      desc: "和动物伙伴交朋友的彩墨小侦探",
    },
    words: [
      {
        id: "g3s1-u3-duck",
        unitId: "g3s1-u3",
        en: "duck",
        zh: "鸭子",
        phonetic: "/dʌk/",
        emoji: "🦆",
        syllables: ["d", "uck"],
        tricky: "ck",
        example: "Look at the duck.",
        exampleZh: "看那只鸭子。",
      },
      {
        id: "g3s1-u3-pig",
        unitId: "g3s1-u3",
        en: "pig",
        zh: "猪",
        phonetic: "/pɪɡ/",
        emoji: "🐷",
        syllables: ["p", "ig"],
        tricky: "i",
        example: "It's a fat pig.",
        exampleZh: "它是一只胖胖的小猪。",
      },
      {
        id: "g3s1-u3-cat",
        unitId: "g3s1-u3",
        en: "cat",
        zh: "猫",
        phonetic: "/kæt/",
        emoji: "🐱",
        syllables: ["c", "at"],
        tricky: "a",
        example: "I like this cat.",
        exampleZh: "我喜欢这只猫。",
      },
      {
        id: "g3s1-u3-bear",
        unitId: "g3s1-u3",
        en: "bear",
        zh: "熊",
        phonetic: "/ber/",
        emoji: "🐻",
        syllables: ["b", "ear"],
        tricky: "ea",
        example: "Look at the brown bear.",
        exampleZh: "看那只棕色的熊。",
      },
      {
        id: "g3s1-u3-dog",
        unitId: "g3s1-u3",
        en: "dog",
        zh: "狗",
        phonetic: "/dɔːɡ/",
        emoji: "🐶",
        syllables: ["d", "og"],
        tricky: "o",
        example: "I have a cute dog.",
        exampleZh: "我有一只可爱的小狗。",
      },
      {
        id: "g3s1-u3-elephant",
        unitId: "g3s1-u3",
        en: "elephant",
        zh: "大象",
        phonetic: "/ˈelɪfənt/",
        emoji: "🐘",
        syllables: ["el", "e", "phant"],
        tricky: "ph",
        example: "Look at the elephant!",
        exampleZh: "快看那头大象！",
      },
      {
        id: "g3s1-u3-monkey",
        unitId: "g3s1-u3",
        en: "monkey",
        zh: "猴子",
        phonetic: "/ˈmʌŋki/",
        emoji: "🐒",
        syllables: ["mon", "key"],
        tricky: "ey",
        example: "Act like a monkey.",
        exampleZh: "学一学小猴子。",
      },
      {
        id: "g3s1-u3-bird",
        unitId: "g3s1-u3",
        en: "bird",
        zh: "鸟",
        phonetic: "/bɜːrd/",
        emoji: "🐦",
        syllables: ["b", "ird"],
        tricky: "ir",
        example: "Act like a bird.",
        exampleZh: "学一学小鸟飞。",
      },
      {
        id: "g3s1-u3-tiger",
        unitId: "g3s1-u3",
        en: "tiger",
        zh: "老虎",
        phonetic: "/ˈtaɪɡər/",
        emoji: "🐯",
        syllables: ["ti", "ger"],
        tricky: "i",
        example: "Act like a tiger.",
        exampleZh: "学一学大老虎。",
      },
      {
        id: "g3s1-u3-panda",
        unitId: "g3s1-u3",
        en: "panda",
        zh: "熊猫",
        phonetic: "/ˈpændə/",
        emoji: "🐼",
        syllables: ["pan", "da"],
        tricky: "an",
        example: "The panda is black and white.",
        exampleZh: "大熊猫是黑白相间的。",
      },
      {
        id: "g3s1-u3-zoo",
        unitId: "g3s1-u3",
        en: "zoo",
        zh: "动物园",
        phonetic: "/zuː/",
        emoji: "🦁",
        syllables: ["z", "oo"],
        tricky: "oo",
        example: "Let's go to the zoo!",
        exampleZh: "我们一起去动物园吧！",
      },
      {
        id: "g3s1-u3-funny",
        unitId: "g3s1-u3",
        en: "funny",
        zh: "滑稽的；好笑的",
        phonetic: "/ˈfʌni/",
        emoji: "🤡",
        syllables: ["fun", "ny"],
        tricky: "nn",
        example: "It's a funny dog.",
        exampleZh: "它是一只滑稽的小狗。",
      },
      {
        id: "g3s1-u3-bread",
        unitId: "g3s1-u3",
        en: "bread",
        zh: "面包",
        phonetic: "/bred/",
        emoji: "🍞",
        syllables: ["br", "ead"],
        tricky: "ea",
        example: "I'd like some bread.",
        exampleZh: "我想要一些面包。",
      },
      {
        id: "g3s1-u3-juice",
        unitId: "g3s1-u3",
        en: "juice",
        zh: "果汁",
        phonetic: "/dʒuːs/",
        emoji: "🧃",
        syllables: ["j", "uice"],
        tricky: "ui",
        example: "Have some juice.",
        exampleZh: "喝点果汁吧。",
      },
      {
        id: "g3s1-u3-egg",
        unitId: "g3s1-u3",
        en: "egg",
        zh: "鸡蛋",
        phonetic: "/eɡ/",
        emoji: "🥚",
        syllables: ["e", "gg"],
        tricky: "gg",
        example: "Have an egg, please.",
        exampleZh: "请吃一个鸡蛋。",
      },
      {
        id: "g3s1-u3-milk",
        unitId: "g3s1-u3",
        en: "milk",
        zh: "牛奶",
        phonetic: "/mɪlk/",
        emoji: "🥛",
        syllables: ["m", "ilk"],
        tricky: "lk",
        example: "Drink some milk.",
        exampleZh: "喝点牛奶吧。",
      },
    ],
  },
  {
    id: "g3s1-u4",
    grade: "g3s1",
    gradeLabel: "三年级上册",
    unitLabel: "Unit 4",
    title: "数字美食趴",
    icon: "🎂",
    themeColor: "#FF6B81",
    bossName: "迷糊算术精",
    sticker: {
      id: "st-g3s1-u4",
      name: "派对小寿星",
      icon: "🎂",
      desc: "数清所有美食的彩墨魔法师",
    },
    words: [
      {
        id: "g3s1-u4-water",
        unitId: "g3s1-u4",
        en: "water",
        zh: "水",
        phonetic: "/ˈwɔːtər/",
        emoji: "💧",
        syllables: ["wa", "ter"],
        tricky: "wa",
        example: "Can I have some water?",
        exampleZh: "我可以喝点水吗？",
      },
      {
        id: "g3s1-u4-cake",
        unitId: "g3s1-u4",
        en: "cake",
        zh: "蛋糕",
        phonetic: "/keɪk/",
        emoji: "🍰",
        syllables: ["c", "ake"],
        tricky: "ke",
        example: "Eat some cake.",
        exampleZh: "吃点蛋糕吧。",
      },
      {
        id: "g3s1-u4-fish",
        unitId: "g3s1-u4",
        en: "fish",
        zh: "鱼",
        phonetic: "/fɪʃ/",
        emoji: "🐟",
        syllables: ["f", "ish"],
        tricky: "sh",
        example: "I'd like some fish.",
        exampleZh: "我想要些鱼肉。",
      },
      {
        id: "g3s1-u4-rice",
        unitId: "g3s1-u4",
        en: "rice",
        zh: "米饭",
        phonetic: "/raɪs/",
        emoji: "🍚",
        syllables: ["r", "ice"],
        tricky: "ce",
        example: "Eat some rice.",
        exampleZh: "吃点米饭吧。",
      },
      {
        id: "g3s1-u4-one",
        unitId: "g3s1-u4",
        en: "one",
        zh: "一",
        phonetic: "/wʌn/",
        emoji: "1️⃣",
        syllables: ["o", "ne"],
        tricky: "on",
        example: "This one, please.",
        exampleZh: "请给我这个。",
      },
      {
        id: "g3s1-u4-two",
        unitId: "g3s1-u4",
        en: "two",
        zh: "二",
        phonetic: "/tuː/",
        emoji: "2️⃣",
        syllables: ["tw", "o"],
        tricky: "tw",
        example: "Show me two.",
        exampleZh: "给我比个二。",
      },
      {
        id: "g3s1-u4-three",
        unitId: "g3s1-u4",
        en: "three",
        zh: "三",
        phonetic: "/θriː/",
        emoji: "3️⃣",
        syllables: ["thr", "ee"],
        tricky: "th",
        example: "I see three gifts.",
        exampleZh: "我看见三份礼物。",
      },
      {
        id: "g3s1-u4-four",
        unitId: "g3s1-u4",
        en: "four",
        zh: "四",
        phonetic: "/fɔːr/",
        emoji: "4️⃣",
        syllables: ["f", "our"],
        tricky: "ou",
        example: "I have four crayons.",
        exampleZh: "我有四支蜡笔。",
      },
      {
        id: "g3s1-u4-five",
        unitId: "g3s1-u4",
        en: "five",
        zh: "五",
        phonetic: "/faɪv/",
        emoji: "5️⃣",
        syllables: ["f", "ive"],
        tricky: "ve",
        example: "Give me five!",
        exampleZh: "和我击个掌！",
      },
      {
        id: "g3s1-u4-six",
        unitId: "g3s1-u4",
        en: "six",
        zh: "六",
        phonetic: "/sɪks/",
        emoji: "6️⃣",
        syllables: ["s", "ix"],
        tricky: "x",
        example: "I am six years old.",
        exampleZh: "我六岁了。",
      },
      {
        id: "g3s1-u4-seven",
        unitId: "g3s1-u4",
        en: "seven",
        zh: "七",
        phonetic: "/ˈsevn/",
        emoji: "7️⃣",
        syllables: ["sev", "en"],
        tricky: "v",
        example: "I see seven stars.",
        exampleZh: "我看见七颗星星。",
      },
      {
        id: "g3s1-u4-eight",
        unitId: "g3s1-u4",
        en: "eight",
        zh: "八",
        phonetic: "/eɪt/",
        emoji: "8️⃣",
        syllables: ["eigh", "t"],
        tricky: "gh",
        example: "Eight candles on the cake.",
        exampleZh: "蛋糕上有八根蜡烛。",
      },
      {
        id: "g3s1-u4-nine",
        unitId: "g3s1-u4",
        en: "nine",
        zh: "九",
        phonetic: "/naɪn/",
        emoji: "9️⃣",
        syllables: ["n", "ine"],
        tricky: "in",
        example: "I'm nine years old.",
        exampleZh: "我九岁了。",
      },
      {
        id: "g3s1-u4-ten",
        unitId: "g3s1-u4",
        en: "ten",
        zh: "十",
        phonetic: "/ten/",
        emoji: "🔟",
        syllables: ["t", "en"],
        tricky: "e",
        example: "Count from one to ten.",
        exampleZh: "从一数到十。",
      },
      {
        id: "g3s1-u4-brother",
        unitId: "g3s1-u4",
        en: "brother",
        zh: "哥哥；弟弟",
        phonetic: "/ˈbrʌðər/",
        emoji: "👦",
        syllables: ["bro", "ther"],
        tricky: "th",
        example: "This is my brother.",
        exampleZh: "这是我的哥哥。",
      },
      {
        id: "g3s1-u4-plate",
        unitId: "g3s1-u4",
        en: "plate",
        zh: "盘子",
        phonetic: "/pleɪt/",
        emoji: "🍽️",
        syllables: ["pl", "ate"],
        tricky: "pl",
        example: "How many plates?",
        exampleZh: "有多少个盘子？",
      },
    ],
  },
  {
    id: "g3s2-u1",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 1",
    title: "环球新朋友",
    icon: "🌍",
    themeColor: "#1E90FF",
    bossName: "迷路地球仪",
    sticker: {
      id: "st-g3s2-u1",
      name: "环球小使者",
      icon: "🌍",
      desc: "认识世界各地伙伴的彩墨旅行家",
    },
    words: [
      {
        id: "g3s2-u1-uk",
        unitId: "g3s2-u1",
        en: "UK",
        zh: "英国",
        phonetic: "/ˌjuː ˈkeɪ/",
        emoji: "🇬🇧",
        syllables: ["U", "K"],
        tricky: "K",
        example: "I'm from the UK.",
        exampleZh: "我来自英国。",
      },
      {
        id: "g3s2-u1-canada",
        unitId: "g3s2-u1",
        en: "Canada",
        zh: "加拿大",
        phonetic: "/ˈkænədə/",
        emoji: "🇨🇦",
        syllables: ["Ca", "na", "da"],
        tricky: "Ca",
        example: "She's from Canada.",
        exampleZh: "她来自加拿大。",
      },
      {
        id: "g3s2-u1-usa",
        unitId: "g3s2-u1",
        en: "USA",
        zh: "美国",
        phonetic: "/ˌjuː es ˈeɪ/",
        emoji: "🇺🇸",
        syllables: ["U", "S", "A"],
        tricky: "SA",
        example: "He's from the USA.",
        exampleZh: "他来自美国。",
      },
      {
        id: "g3s2-u1-china",
        unitId: "g3s2-u1",
        en: "China",
        zh: "中国",
        phonetic: "/ˈtʃaɪnə/",
        emoji: "🇨🇳",
        syllables: ["Chi", "na"],
        tricky: "Ch",
        example: "I love China!",
        exampleZh: "我爱中国！",
      },
      {
        id: "g3s2-u1-she",
        unitId: "g3s2-u1",
        en: "she",
        zh: "她",
        phonetic: "/ʃiː/",
        emoji: "👧",
        syllables: ["sh", "e"],
        tricky: "sh",
        example: "She is a new student.",
        exampleZh: "她是一位新同学。",
      },
      {
        id: "g3s2-u1-student",
        unitId: "g3s2-u1",
        en: "student",
        zh: "学生",
        phonetic: "/ˈstuːdnt/",
        emoji: "🎒",
        syllables: ["stu", "dent"],
        tricky: "st",
        example: "I am a student.",
        exampleZh: "我是一名学生。",
      },
      {
        id: "g3s2-u1-pupil",
        unitId: "g3s2-u1",
        en: "pupil",
        zh: "小学生",
        phonetic: "/ˈpjuːpl/",
        emoji: "🧢",
        syllables: ["pu", "pil"],
        tricky: "pu",
        example: "He is a pupil.",
        exampleZh: "他是一名小学生。",
      },
      {
        id: "g3s2-u1-he",
        unitId: "g3s2-u1",
        en: "he",
        zh: "他",
        phonetic: "/hiː/",
        emoji: "🧑",
        syllables: ["h", "e"],
        tricky: "h",
        example: "He is my friend.",
        exampleZh: "他是我的朋友。",
      },
      {
        id: "g3s2-u1-teacher",
        unitId: "g3s2-u1",
        en: "teacher",
        zh: "教师",
        phonetic: "/ˈtiːtʃər/",
        emoji: "👩‍🏫",
        syllables: ["tea", "cher"],
        tricky: "ch",
        example: "Miss White is our teacher.",
        exampleZh: "怀特老师是我们的教师。",
      },
      {
        id: "g3s2-u1-boy",
        unitId: "g3s2-u1",
        en: "boy",
        zh: "男孩",
        phonetic: "/bɔɪ/",
        emoji: "👦",
        syllables: ["b", "oy"],
        tricky: "oy",
        example: "He is a clever boy.",
        exampleZh: "他是一个聪明的男孩。",
      },
      {
        id: "g3s2-u1-and",
        unitId: "g3s2-u1",
        en: "and",
        zh: "和；与",
        phonetic: "/ænd/",
        emoji: "🤝",
        syllables: ["a", "nd"],
        tricky: "nd",
        example: "Boys and girls, welcome!",
        exampleZh: "同学们，欢迎你们！",
      },
      {
        id: "g3s2-u1-girl",
        unitId: "g3s2-u1",
        en: "girl",
        zh: "女孩",
        phonetic: "/ɡɜːrl/",
        emoji: "👧",
        syllables: ["g", "irl"],
        tricky: "ir",
        example: "She is a lovely girl.",
        exampleZh: "她是一个可爱的女孩。",
      },
      {
        id: "g3s2-u1-new",
        unitId: "g3s2-u1",
        en: "new",
        zh: "新的",
        phonetic: "/nuː/",
        emoji: "✨",
        syllables: ["n", "ew"],
        tricky: "ew",
        example: "We have two new friends.",
        exampleZh: "我们有两位新朋友。",
      },
      {
        id: "g3s2-u1-friend",
        unitId: "g3s2-u1",
        en: "friend",
        zh: "朋友",
        phonetic: "/frend/",
        emoji: "🧑‍🤝‍🧑",
        syllables: ["fr", "iend"],
        tricky: "ie",
        example: "You are my good friend.",
        exampleZh: "你是我的好朋友。",
      },
      {
        id: "g3s2-u1-today",
        unitId: "g3s2-u1",
        en: "today",
        zh: "今天",
        phonetic: "/təˈdeɪ/",
        emoji: "📅",
        syllables: ["to", "day"],
        tricky: "ay",
        example: "We are happy today!",
        exampleZh: "我们今天很开心！",
      },
      {
        id: "g3s2-u1-father",
        unitId: "g3s2-u1",
        en: "father",
        zh: "爸爸；父亲",
        phonetic: "/ˈfɑːðər/",
        emoji: "👨",
        syllables: ["fa", "ther"],
        tricky: "th",
        example: "Who's that man? He's my father.",
        exampleZh: "那位男士是谁？他是我爸爸。",
      },
      {
        id: "g3s2-u1-dad",
        unitId: "g3s2-u1",
        en: "dad",
        zh: "爸爸",
        phonetic: "/dæd/",
        emoji: "🧔",
        syllables: ["d", "ad"],
        tricky: "a",
        example: "Dad, this is my friend.",
        exampleZh: "爸爸，这是我的朋友。",
      },
      {
        id: "g3s2-u1-man",
        unitId: "g3s2-u1",
        en: "man",
        zh: "男人",
        phonetic: "/mæn/",
        emoji: "🧍‍♂️",
        syllables: ["m", "an"],
        tricky: "a",
        example: "That tall man is my uncle.",
        exampleZh: "那个高个子男人是我叔叔。",
      },
    ],
  },
  {
    id: "g3s2-u2",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 2",
    title: "幸福大家庭",
    icon: "🏡",
    themeColor: "#FFA502",
    bossName: "变身泡泡怪",
    sticker: {
      id: "st-g3s2-u2",
      name: "暖心小棉袄",
      icon: "🏡",
      desc: "守护温暖大家庭的彩墨小天使",
    },
    words: [
      {
        id: "g3s2-u2-woman",
        unitId: "g3s2-u2",
        en: "woman",
        zh: "女人",
        phonetic: "/ˈwʊmən/",
        emoji: "🧍‍♀️",
        syllables: ["wo", "man"],
        tricky: "wo",
        example: "Who's that woman?",
        exampleZh: "那位女士是谁？",
      },
      {
        id: "g3s2-u2-mother",
        unitId: "g3s2-u2",
        en: "mother",
        zh: "妈妈；母亲",
        phonetic: "/ˈmʌðər/",
        emoji: "👩‍👧",
        syllables: ["mo", "ther"],
        tricky: "th",
        example: "She is my mother.",
        exampleZh: "她是我的妈妈。",
      },
      {
        id: "g3s2-u2-sister",
        unitId: "g3s2-u2",
        en: "sister",
        zh: "姐姐；妹妹",
        phonetic: "/ˈsɪstər/",
        emoji: "👧",
        syllables: ["sis", "ter"],
        tricky: "st",
        example: "Is she your sister?",
        exampleZh: "她是你的姐姐吗？",
      },
      {
        id: "g3s2-u2-brother",
        unitId: "g3s2-u2",
        en: "brother",
        zh: "哥哥；弟弟",
        phonetic: "/ˈbrʌðər/",
        emoji: "👦",
        syllables: ["bro", "ther"],
        tricky: "br",
        example: "He is my little brother.",
        exampleZh: "他是我的小弟弟。",
      },
      {
        id: "g3s2-u2-grandmother",
        unitId: "g3s2-u2",
        en: "grandmother",
        zh: "奶奶；外婆",
        phonetic: "/ˈɡrænmʌðər/",
        emoji: "👵",
        syllables: ["grand", "mo", "ther"],
        tricky: "nd",
        example: "My grandmother loves me.",
        exampleZh: "我的奶奶很疼爱我。",
      },
      {
        id: "g3s2-u2-grandma",
        unitId: "g3s2-u2",
        en: "grandma",
        zh: "奶奶；姥姥",
        phonetic: "/ˈɡrænmɑː/",
        emoji: "🧶",
        syllables: ["grand", "ma"],
        tricky: "dm",
        example: "Grandma makes yummy cakes.",
        exampleZh: "奶奶做的蛋糕真好吃。",
      },
      {
        id: "g3s2-u2-grandfather",
        unitId: "g3s2-u2",
        en: "grandfather",
        zh: "爷爷；外公",
        phonetic: "/ˈɡrænfɑːðər/",
        emoji: "👴",
        syllables: ["grand", "fa", "ther"],
        tricky: "df",
        example: "My grandfather likes reading.",
        exampleZh: "我爷爷喜欢看书。",
      },
      {
        id: "g3s2-u2-grandpa",
        unitId: "g3s2-u2",
        en: "grandpa",
        zh: "爷爷；姥爷",
        phonetic: "/ˈɡrænpɑː/",
        emoji: "👓",
        syllables: ["grand", "pa"],
        tricky: "dp",
        example: "Grandpa is tall and kind.",
        exampleZh: "爷爷又高又和蔼。",
      },
      {
        id: "g3s2-u2-family",
        unitId: "g3s2-u2",
        en: "family",
        zh: "家庭",
        phonetic: "/ˈfæməli/",
        emoji: "👨‍👩‍👧‍👦",
        syllables: ["fa", "mi", "ly"],
        tricky: "ly",
        example: "I love my family!",
        exampleZh: "我爱我的家人！",
      },
      {
        id: "g3s2-u2-thin",
        unitId: "g3s2-u2",
        en: "thin",
        zh: "瘦的",
        phonetic: "/θɪn/",
        emoji: "🥢",
        syllables: ["th", "in"],
        tricky: "th",
        example: "The monkey is thin.",
        exampleZh: "那只猴子瘦瘦的。",
      },
      {
        id: "g3s2-u2-fat",
        unitId: "g3s2-u2",
        en: "fat",
        zh: "胖的",
        phonetic: "/fæt/",
        emoji: "🦭",
        syllables: ["f", "at"],
        tricky: "a",
        example: "Look at the fat cat.",
        exampleZh: "看那只胖胖的猫。",
      },
      {
        id: "g3s2-u2-tall",
        unitId: "g3s2-u2",
        en: "tall",
        zh: "高的",
        phonetic: "/tɔːl/",
        emoji: "🌲",
        syllables: ["t", "all"],
        tricky: "ll",
        example: "The giraffe is so tall!",
        exampleZh: "长颈鹿真是太高了！",
      },
      {
        id: "g3s2-u2-short",
        unitId: "g3s2-u2",
        en: "short",
        zh: "矮的；短的",
        phonetic: "/ʃɔːrt/",
        emoji: "🍄",
        syllables: ["sh", "ort"],
        tricky: "sh",
        example: "It has a short tail.",
        exampleZh: "它有一条短短的尾巴。",
      },
      {
        id: "g3s2-u2-long",
        unitId: "g3s2-u2",
        en: "long",
        zh: "长的",
        phonetic: "/lɔːŋ/",
        emoji: "🐍",
        syllables: ["l", "ong"],
        tricky: "ng",
        example: "It has a long nose.",
        exampleZh: "它有一个长长的鼻子。",
      },
      {
        id: "g3s2-u2-small",
        unitId: "g3s2-u2",
        en: "small",
        zh: "小的",
        phonetic: "/smɔːl/",
        emoji: "🐭",
        syllables: ["sm", "all"],
        tricky: "sm",
        example: "It has small eyes.",
        exampleZh: "它有一双小眼睛。",
      },
      {
        id: "g3s2-u2-big",
        unitId: "g3s2-u2",
        en: "big",
        zh: "大的",
        phonetic: "/bɪɡ/",
        emoji: "🐳",
        syllables: ["b", "ig"],
        tricky: "i",
        example: "It has a big body.",
        exampleZh: "它有一个大大的身体。",
      },
      {
        id: "g3s2-u2-giraffe",
        unitId: "g3s2-u2",
        en: "giraffe",
        zh: "长颈鹿",
        phonetic: "/dʒəˈræf/",
        emoji: "🦒",
        syllables: ["gi", "raffe"],
        tricky: "gi",
        example: "Look at that giraffe!",
        exampleZh: "看那只长颈鹿！",
      },
      {
        id: "g3s2-u2-so",
        unitId: "g3s2-u2",
        en: "so",
        zh: "这么；那么",
        phonetic: "/soʊ/",
        emoji: "😲",
        syllables: ["s", "o"],
        tricky: "o",
        example: "You are so tall!",
        exampleZh: "你真高呀！",
      },
    ],
  },
  {
    id: "g3s2-u3",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 3",
    title: "玩具藏宝屋",
    icon: "🧸",
    themeColor: "#A55EEA",
    bossName: "捣蛋积木怪",
    sticker: {
      id: "st-g3s2-u3",
      name: "寻宝小队长",
      icon: "🧸",
      desc: "找到每一件玩具的彩墨小雷达",
    },
    words: [
      {
        id: "g3s2-u3-children",
        unitId: "g3s2-u3",
        en: "children",
        zh: "孩子们",
        phonetic: "/ˈtʃɪldrən/",
        emoji: "👧👦",
        syllables: ["chil", "dren"],
        tricky: "ch",
        example: "Come here, children!",
        exampleZh: "孩子们，到这里来！",
      },
      {
        id: "g3s2-u3-tail",
        unitId: "g3s2-u3",
        en: "tail",
        zh: "尾巴",
        phonetic: "/teɪl/",
        emoji: "🦊",
        syllables: ["t", "ail"],
        tricky: "ai",
        example: "The fox has a big tail.",
        exampleZh: "狐狸有一条大尾巴。",
      },
      {
        id: "g3s2-u3-on",
        unitId: "g3s2-u3",
        en: "on",
        zh: "在……上面",
        phonetic: "/ɑːn/",
        emoji: "⬆️",
        syllables: ["o", "n"],
        tricky: "o",
        example: "The book is on the desk.",
        exampleZh: "书在书桌上面。",
      },
      {
        id: "g3s2-u3-in",
        unitId: "g3s2-u3",
        en: "in",
        zh: "在……里面",
        phonetic: "/ɪn/",
        emoji: "📥",
        syllables: ["i", "n"],
        tricky: "i",
        example: "It's in your bag.",
        exampleZh: "它在你的书包里面。",
      },
      {
        id: "g3s2-u3-under",
        unitId: "g3s2-u3",
        en: "under",
        zh: "在……下面",
        phonetic: "/ˈʌndər/",
        emoji: "⬇️",
        syllables: ["un", "der"],
        tricky: "un",
        example: "Look under the chair.",
        exampleZh: "看看椅子下面。",
      },
      {
        id: "g3s2-u3-chair",
        unitId: "g3s2-u3",
        en: "chair",
        zh: "椅子",
        phonetic: "/tʃer/",
        emoji: "🪑",
        syllables: ["ch", "air"],
        tricky: "ch",
        example: "Put your bag on the chair.",
        exampleZh: "把书包放在椅子上。",
      },
      {
        id: "g3s2-u3-desk",
        unitId: "g3s2-u3",
        en: "desk",
        zh: "书桌",
        phonetic: "/desk/",
        emoji: "🪵",
        syllables: ["d", "esk"],
        tricky: "sk",
        example: "My ruler is on the desk.",
        exampleZh: "我的尺子在书桌上。",
      },
      {
        id: "g3s2-u3-cap",
        unitId: "g3s2-u3",
        en: "cap",
        zh: "鸭舌帽",
        phonetic: "/kæp/",
        emoji: "🧢",
        syllables: ["c", "ap"],
        tricky: "a",
        example: "Put on a cap.",
        exampleZh: "戴上一顶帽子。",
      },
      {
        id: "g3s2-u3-ball",
        unitId: "g3s2-u3",
        en: "ball",
        zh: "球",
        phonetic: "/bɔːl/",
        emoji: "⚽",
        syllables: ["b", "all"],
        tricky: "ll",
        example: "Bounce a ball.",
        exampleZh: "拍一拍球。",
      },
      {
        id: "g3s2-u3-car",
        unitId: "g3s2-u3",
        en: "car",
        zh: "小汽车",
        phonetic: "/kɑːr/",
        emoji: "🚗",
        syllables: ["c", "ar"],
        tricky: "ar",
        example: "Drive a toy car.",
        exampleZh: "开一开玩具小汽车。",
      },
      {
        id: "g3s2-u3-boat",
        unitId: "g3s2-u3",
        en: "boat",
        zh: "小船",
        phonetic: "/boʊt/",
        emoji: "⛵",
        syllables: ["b", "oat"],
        tricky: "oa",
        example: "Row a boat.",
        exampleZh: "划一划小船。",
      },
      {
        id: "g3s2-u3-map",
        unitId: "g3s2-u3",
        en: "map",
        zh: "地图",
        phonetic: "/mæp/",
        emoji: "🗺️",
        syllables: ["m", "ap"],
        tricky: "a",
        example: "Read a map.",
        exampleZh: "看一看地图。",
      },
      {
        id: "g3s2-u3-toy",
        unitId: "g3s2-u3",
        en: "toy",
        zh: "玩具",
        phonetic: "/tɔɪ/",
        emoji: "🧸",
        syllables: ["t", "oy"],
        tricky: "oy",
        example: "I have a new toy.",
        exampleZh: "我有一个新玩具。",
      },
      {
        id: "g3s2-u3-box",
        unitId: "g3s2-u3",
        en: "box",
        zh: "盒子；箱子",
        phonetic: "/bɑːks/",
        emoji: "📦",
        syllables: ["b", "ox"],
        tricky: "x",
        example: "It's in the toy box.",
        exampleZh: "它在玩具盒里。",
      },
      {
        id: "g3s2-u3-pear",
        unitId: "g3s2-u3",
        en: "pear",
        zh: "梨",
        phonetic: "/per/",
        emoji: "🍐",
        syllables: ["p", "ear"],
        tricky: "ea",
        example: "Do you like pears?",
        exampleZh: "你喜欢吃梨吗？",
      },
      {
        id: "g3s2-u3-apple",
        unitId: "g3s2-u3",
        en: "apple",
        zh: "苹果",
        phonetic: "/ˈæpl/",
        emoji: "🍎",
        syllables: ["ap", "ple"],
        tricky: "pp",
        example: "An apple a day!",
        exampleZh: "每天一个苹果！",
      },
      {
        id: "g3s2-u3-orange",
        unitId: "g3s2-u3",
        en: "orange",
        zh: "橙子",
        phonetic: "/ˈɔrɪndʒ/",
        emoji: "🍊",
        syllables: ["or", "ange"],
        tricky: "ge",
        example: "I'd like an orange.",
        exampleZh: "我想要一个橙子。",
      },
      {
        id: "g3s2-u3-banana",
        unitId: "g3s2-u3",
        en: "banana",
        zh: "香蕉",
        phonetic: "/bəˈnænə/",
        emoji: "🍌",
        syllables: ["ba", "na", "na"],
        tricky: "na",
        example: "Have a sweet banana.",
        exampleZh: "吃一根甜甜的香蕉吧。",
      },
    ],
  },
  {
    id: "g3s2-u4",
    grade: "g3s2",
    gradeLabel: "三年级下册",
    unitLabel: "Unit 4",
    title: "果园数星星",
    icon: "🍓",
    themeColor: "#FF4757",
    bossName: "酸甜果冻怪",
    sticker: {
      id: "st-g3s2-u4",
      name: "丰收小能手",
      icon: "🍓",
      desc: "采满甜甜果篮的彩墨神射手",
    },
    words: [
      {
        id: "g3s2-u4-watermelon",
        unitId: "g3s2-u4",
        en: "watermelon",
        zh: "西瓜",
        phonetic: "/ˈwɔːtərmelən/",
        emoji: "🍉",
        syllables: ["wa", "ter", "me", "lon"],
        tricky: "wa",
        example: "Let's buy a watermelon.",
        exampleZh: "我们买一个大西瓜吧。",
      },
      {
        id: "g3s2-u4-strawberry",
        unitId: "g3s2-u4",
        en: "strawberry",
        zh: "草莓",
        phonetic: "/ˈstrɔːberi/",
        emoji: "🍓",
        syllables: ["straw", "ber", "ry"],
        tricky: "aw",
        example: "Do you like strawberries?",
        exampleZh: "你喜欢吃草莓吗？",
      },
      {
        id: "g3s2-u4-grape",
        unitId: "g3s2-u4",
        en: "grape",
        zh: "葡萄",
        phonetic: "/ɡreɪp/",
        emoji: "🍇",
        syllables: ["gr", "ape"],
        tricky: "gr",
        example: "I like sweet grapes.",
        exampleZh: "我喜欢吃甜葡萄。",
      },
      {
        id: "g3s2-u4-buy",
        unitId: "g3s2-u4",
        en: "buy",
        zh: "买",
        phonetic: "/baɪ/",
        emoji: "🛒",
        syllables: ["b", "uy"],
        tricky: "uy",
        example: "Let's buy some fruit.",
        exampleZh: "我们买点水果吧。",
      },
      {
        id: "g3s2-u4-fruit",
        unitId: "g3s2-u4",
        en: "fruit",
        zh: "水果",
        phonetic: "/fruːt/",
        emoji: "🧺",
        syllables: ["fr", "uit"],
        tricky: "ui",
        example: "Have some fresh fruit.",
        exampleZh: "吃些新鲜水果吧。",
      },
      {
        id: "g3s2-u4-eleven",
        unitId: "g3s2-u4",
        en: "eleven",
        zh: "十一",
        phonetic: "/ɪˈlevn/",
        emoji: "🕯️",
        syllables: ["e", "lev", "en"],
        tricky: "v",
        example: "I see eleven birds.",
        exampleZh: "我看见十一只小鸟。",
      },
      {
        id: "g3s2-u4-twelve",
        unitId: "g3s2-u4",
        en: "twelve",
        zh: "十二",
        phonetic: "/twelv/",
        emoji: "🕛",
        syllables: ["tw", "elve"],
        tricky: "ve",
        example: "There are twelve apples.",
        exampleZh: "这里有十二个苹果。",
      },
      {
        id: "g3s2-u4-thirteen",
        unitId: "g3s2-u4",
        en: "thirteen",
        zh: "十三",
        phonetic: "/ˌθɜːrˈtiːn/",
        emoji: "🍀",
        syllables: ["thir", "teen"],
        tricky: "th",
        example: "I have thirteen pencils.",
        exampleZh: "我有十三支铅笔。",
      },
      {
        id: "g3s2-u4-fourteen",
        unitId: "g3s2-u4",
        en: "fourteen",
        zh: "十四",
        phonetic: "/ˌfɔːrˈtiːn/",
        emoji: "🎈",
        syllables: ["four", "teen"],
        tricky: "ou",
        example: "We have fourteen balloons.",
        exampleZh: "我们有十四个气球。",
      },
      {
        id: "g3s2-u4-fifteen",
        unitId: "g3s2-u4",
        en: "fifteen",
        zh: "十五",
        phonetic: "/ˌfɪfˈtiːn/",
        emoji: "🌕",
        syllables: ["fif", "teen"],
        tricky: "ee",
        example: "Count to fifteen.",
        exampleZh: "数到十五。",
      },
      {
        id: "g3s2-u4-sixteen",
        unitId: "g3s2-u4",
        en: "sixteen",
        zh: "十六",
        phonetic: "/ˌsɪksˈtiːn/",
        emoji: "🍬",
        syllables: ["six", "teen"],
        tricky: "x",
        example: "Sixteen candies in the jar.",
        exampleZh: "罐子里有十六颗糖。",
      },
      {
        id: "g3s2-u4-seventeen",
        unitId: "g3s2-u4",
        en: "seventeen",
        zh: "十七",
        phonetic: "/ˌsevnˈtiːn/",
        emoji: "🌟",
        syllables: ["se", "ven", "teen"],
        tricky: "ev",
        example: "Seventeen stars shine bright.",
        exampleZh: "十七颗星星闪闪发光。",
      },
      {
        id: "g3s2-u4-eighteen",
        unitId: "g3s2-u4",
        en: "eighteen",
        zh: "十八",
        phonetic: "/ˌeɪˈtiːn/",
        emoji: "🖍️",
        syllables: ["eigh", "teen"],
        tricky: "gh",
        example: "You have eighteen crayons.",
        exampleZh: "你有十八支蜡笔。",
      },
      {
        id: "g3s2-u4-nineteen",
        unitId: "g3s2-u4",
        en: "nineteen",
        zh: "十九",
        phonetic: "/ˌnaɪnˈtiːn/",
        emoji: "🦋",
        syllables: ["nine", "teen"],
        tricky: "ne",
        example: "Nineteen butterflies fly.",
        exampleZh: "十九只蝴蝶在飞舞。",
      },
      {
        id: "g3s2-u4-twenty",
        unitId: "g3s2-u4",
        en: "twenty",
        zh: "二十",
        phonetic: "/ˈtwenti/",
        emoji: "🏅",
        syllables: ["twen", "ty"],
        tricky: "tw",
        example: "We have twenty cars!",
        exampleZh: "我们有二十辆小汽车！",
      },
      {
        id: "g3s2-u4-kite",
        unitId: "g3s2-u4",
        en: "kite",
        zh: "风筝",
        phonetic: "/kaɪt/",
        emoji: "🪁",
        syllables: ["k", "ite"],
        tricky: "te",
        example: "Look at the kites!",
        exampleZh: "看天上的风筝！",
      },
      {
        id: "g3s2-u4-beautiful",
        unitId: "g3s2-u4",
        en: "beautiful",
        zh: "美丽的",
        phonetic: "/ˈbjuːtɪfl/",
        emoji: "🌈",
        syllables: ["beau", "ti", "ful"],
        tricky: "ea",
        example: "Oh, it's so beautiful!",
        exampleZh: "哇，它好美呀！",
      },
    ],
  },
];

const ALL_WORDS = UNITS.flatMap((unit) => unit.words);

const WORD_MAP = new Map(ALL_WORDS.map((word) => [word.id, word]));

const PRAISE_LINES = [
  "太棒啦，一发入魂！",
  "这都能秒答，你明明早就记住啦！",
  "彩墨泡泡炸开啦，小射手真厉害！",
  "耳朵真灵，一听就打中了！",
  "完美连击！小鱼老师给你点大大的赞！",
  "哇塞，这拼读功力又涨了一大截！",
  "准得像小神枪手，继续冲呀！",
  "墨水小怪都看呆啦，太强了吧！",
  "今天的状态像小太阳一样发光！",
  "这么难的词也被你轻松拿下啦！",
  "节奏感超好，单词小宇宙爆发啦！",
  "叮咚！又收服一个单词小精灵！",
];

const ENCOURAGE_LINES = [
  "差一点点就打中啦，再听一遍小喇叭！",
  "没关系呀，刚才那发水花在帮你记住它呢！",
  "别着急，看看亮起来的小字母提示吧！",
  "小鱼老师陪着你，再来一发试试看！",
  "记住这个小机关，下一发一定能稳稳命中！",
  "很棒的尝试！多听一次发音就更熟啦！",
  "错一次没关系，它马上就会变成你的老朋友！",
  "深呼吸，瞄准亮晶晶的音节泡泡再打一次！",
];

const BOSS_LINES = {
  intro: [
    "嘿嘿，我是懒洋洋墨水怪！敢来用彩墨水枪叫醒我吗？",
    "想拿走单元贴纸？先接住我的英语单词大考验吧！",
    "哇哈哈，我把这些单词藏进彩墨泡泡里啦，快来找找看！",
  ],
  deflate: [
    "哎哟！被你的彩墨水花打中了，好痒好舒服……",
    "哇啊！你竟然连这题都会，我的墨水盾牌漏气啦！",
    "停一停！你怎么越打越准呀，我要变小啦！",
  ],
  sneeze: [
    "阿嚏——！彩墨水花飞进鼻子里啦，但这次我先躲过去啦！",
    "呼呼，差点被水枪冲走！再给你一次出招的机会！",
    "阿嚏！这个小词可有点狡猾哦，看准字母再来一发！",
  ],
  victory: [
    "噗通！我彻底被你治好睡意啦，单元贴纸送给你！",
    "服气服气！你是真正的单词神射手，我们交个朋友吧！",
    "哇，浑身洗得亮晶晶的！这枚闪亮贴纸归你啦！",
  ],
};

return { UNITS, ALL_WORDS, WORD_MAP, PRAISE_LINES, ENCOURAGE_LINES, BOSS_LINES };

  })();

  const __wordAudioMap = (function () {
// 自动生成的三年级英语单词离线发音映射表（纯 ESM）
// 路径相对于 assets/audio/
const WORD_AUDIO_MAP = {
  "and": "words/w_and.mp3",
  "apple": "words/w_apple.mp3",
  "arm": "words/w_arm.mp3",
  "bag": "words/w_bag.mp3",
  "ball": "words/w_ball.mp3",
  "banana": "words/w_banana.mp3",
  "bear": "words/w_bear.mp3",
  "beautiful": "words/w_beautiful.mp3",
  "big": "words/w_big.mp3",
  "bird": "words/w_bird.mp3",
  "black": "words/w_black.mp3",
  "blue": "words/w_blue.mp3",
  "boat": "words/w_boat.mp3",
  "body": "words/w_body.mp3",
  "book": "words/w_book.mp3",
  "box": "words/w_box.mp3",
  "boy": "words/w_boy.mp3",
  "bread": "words/w_bread.mp3",
  "brother": "words/w_brother.mp3",
  "brown": "words/w_brown.mp3",
  "buy": "words/w_buy.mp3",
  "cake": "words/w_cake.mp3",
  "canada": "words/w_canada.mp3",
  "cap": "words/w_cap.mp3",
  "car": "words/w_car.mp3",
  "cat": "words/w_cat.mp3",
  "chair": "words/w_chair.mp3",
  "children": "words/w_children.mp3",
  "china": "words/w_china.mp3",
  "crayon": "words/w_crayon.mp3",
  "dad": "words/w_dad.mp3",
  "desk": "words/w_desk.mp3",
  "dog": "words/w_dog.mp3",
  "duck": "words/w_duck.mp3",
  "ear": "words/w_ear.mp3",
  "egg": "words/w_egg.mp3",
  "eight": "words/w_eight.mp3",
  "eighteen": "words/w_eighteen.mp3",
  "elephant": "words/w_elephant.mp3",
  "eleven": "words/w_eleven.mp3",
  "eraser": "words/w_eraser.mp3",
  "eye": "words/w_eye.mp3",
  "face": "words/w_face.mp3",
  "family": "words/w_family.mp3",
  "fat": "words/w_fat.mp3",
  "father": "words/w_father.mp3",
  "fifteen": "words/w_fifteen.mp3",
  "fish": "words/w_fish.mp3",
  "five": "words/w_five.mp3",
  "foot": "words/w_foot.mp3",
  "four": "words/w_four.mp3",
  "fourteen": "words/w_fourteen.mp3",
  "friend": "words/w_friend.mp3",
  "fruit": "words/w_fruit.mp3",
  "funny": "words/w_funny.mp3",
  "giraffe": "words/w_giraffe.mp3",
  "girl": "words/w_girl.mp3",
  "grandfather": "words/w_grandfather.mp3",
  "grandma": "words/w_grandma.mp3",
  "grandmother": "words/w_grandmother.mp3",
  "grandpa": "words/w_grandpa.mp3",
  "grape": "words/w_grape.mp3",
  "green": "words/w_green.mp3",
  "hand": "words/w_hand.mp3",
  "he": "words/w_he.mp3",
  "head": "words/w_head.mp3",
  "in": "words/w_in.mp3",
  "juice": "words/w_juice.mp3",
  "kite": "words/w_kite.mp3",
  "leg": "words/w_leg.mp3",
  "long": "words/w_long.mp3",
  "man": "words/w_man.mp3",
  "map": "words/w_map.mp3",
  "milk": "words/w_milk.mp3",
  "monkey": "words/w_monkey.mp3",
  "mother": "words/w_mother.mp3",
  "mouth": "words/w_mouth.mp3",
  "mum": "words/w_mum.mp3",
  "new": "words/w_new.mp3",
  "nine": "words/w_nine.mp3",
  "nineteen": "words/w_nineteen.mp3",
  "no": "words/w_no.mp3",
  "nose": "words/w_nose.mp3",
  "ok": "words/w_ok.mp3",
  "on": "words/w_on.mp3",
  "one": "words/w_one.mp3",
  "orange": "words/w_orange.mp3",
  "panda": "words/w_panda.mp3",
  "pear": "words/w_pear.mp3",
  "pen": "words/w_pen.mp3",
  "pencil": "words/w_pencil.mp3",
  "pencil box": "words/w_pencil_box.mp3",
  "pig": "words/w_pig.mp3",
  "plate": "words/w_plate.mp3",
  "pupil": "words/w_pupil.mp3",
  "red": "words/w_red.mp3",
  "rice": "words/w_rice.mp3",
  "ruler": "words/w_ruler.mp3",
  "school": "words/w_school.mp3",
  "seven": "words/w_seven.mp3",
  "seventeen": "words/w_seventeen.mp3",
  "she": "words/w_she.mp3",
  "short": "words/w_short.mp3",
  "sister": "words/w_sister.mp3",
  "six": "words/w_six.mp3",
  "sixteen": "words/w_sixteen.mp3",
  "small": "words/w_small.mp3",
  "so": "words/w_so.mp3",
  "strawberry": "words/w_strawberry.mp3",
  "student": "words/w_student.mp3",
  "tail": "words/w_tail.mp3",
  "tall": "words/w_tall.mp3",
  "teacher": "words/w_teacher.mp3",
  "ten": "words/w_ten.mp3",
  "thin": "words/w_thin.mp3",
  "thirteen": "words/w_thirteen.mp3",
  "three": "words/w_three.mp3",
  "tiger": "words/w_tiger.mp3",
  "today": "words/w_today.mp3",
  "toy": "words/w_toy.mp3",
  "twelve": "words/w_twelve.mp3",
  "twenty": "words/w_twenty.mp3",
  "two": "words/w_two.mp3",
  "uk": "words/w_uk.mp3",
  "under": "words/w_under.mp3",
  "usa": "words/w_usa.mp3",
  "water": "words/w_water.mp3",
  "watermelon": "words/w_watermelon.mp3",
  "white": "words/w_white.mp3",
  "woman": "words/w_woman.mp3",
  "yellow": "words/w_yellow.mp3",
  "your": "words/w_your.mp3",
  "zoo": "words/w_zoo.mp3",
};

return { WORD_AUDIO_MAP };

  })();

  const __memory = (function (tsFsrsMod, wordsMod) {
    const { createEmptyCard, fsrs, generatorParameters, Rating } = tsFsrsMod;
    const { UNITS, ALL_WORDS, WORD_MAP } = wordsMod;
const STORAGE_KEY = 'xiaoyu_word_splash_v1';

const fsrsParams = generatorParameters({
  enable_fuzz: true,
  enable_short_term: true,
});
const scheduler = fsrs(fsrsParams);

const UNIT_MAP = new Map(UNITS.map((unit) => [unit.id, unit]));

const WEAPONS = [
  {
    id: 'classic',
    name: '经典青橙冲锋枪',
    desc: '青橙彩墨爆球 · 均衡顺手制式装备',
    fxTag: '青橙爆球',
    price: 0,
    colors: ['#00D2FF', '#FF7A00'],
    xpMult: 1,
    coinMult: 1,
    tag: '制式基础',
  },
  {
    id: 'twin_cyan',
    name: '极光电青双管炮',
    desc: '双联螺旋电弧弹 + 闪电击穿 · +20% 经验',
    fxTag: '双螺旋电弧',
    price: 40,
    colors: ['#00E5FF', '#38BDF8'],
    xpMult: 1.2,
    coinMult: 1,
    tag: '+20% 经验',
  },
  {
    id: 'frost_lance',
    name: '极寒冰晶狙击枪',
    desc: '高速冰蓝光矢 + 六角雪花爆裂 · +15% 经验与星币',
    fxTag: '穿透冰晶矢',
    price: 60,
    colors: ['#38BDF8', '#E0F2FE', '#0284C7'],
    xpMult: 1.15,
    coinMult: 1.15,
    tag: '+15% 双加成',
  },
  {
    id: 'lava_cannon',
    name: '霓虹烈焰加农炮',
    desc: '重型熔岩火球 + 烈焰冲击波环 · +25% 星币',
    fxTag: '熔岩冲击波',
    price: 80,
    colors: ['#FF5E3A', '#FFC312'],
    xpMult: 1,
    coinMult: 1.25,
    tag: '+25% 星币',
  },
  {
    id: 'bubble_gatling',
    name: '泡泡加特林连射枪',
    desc: '四连发高速五彩泡泡齐射 · +20% 经验与星币',
    fxTag: '4连泡泡弹幕',
    price: 100,
    colors: ['#EC4899', '#00E5FF', '#FDE047'],
    xpMult: 1.2,
    coinMult: 1.2,
    tag: '4连发齐射',
  },
  {
    id: 'volt_whip',
    name: '雷霆磁暴电浆炮',
    desc: '瞬发全场锯齿闪电光束 + 6连电弧 · +30% 经验',
    fxTag: '贯通高压闪电',
    price: 120,
    colors: ['#FACC15', '#6366F1', '#FFFFFF'],
    xpMult: 1.3,
    coinMult: 1,
    tag: '+30% 经验',
  },
  {
    id: 'prism_ult',
    name: '星光彩虹终极炮',
    desc: '瞬发彩虹棱镜激光 + 双星彗尾 · +25% 经验与星币',
    fxTag: '彩虹棱镜激光',
    price: 150,
    colors: ['#00E5FF', '#C6FF00', '#FF5E3A', '#B44CFF'],
    xpMult: 1.25,
    coinMult: 1.25,
    tag: '双倍光环',
  },
  {
    id: 'galaxy_nova',
    name: '星云黑洞引力炮',
    desc: '深空星云旋涡炮 + 新星脉冲环 · +35% 经验与星币',
    fxTag: '星云旋涡新星',
    price: 220,
    colors: ['#7C3AED', '#F472B6', '#FDE047'],
    xpMult: 1.35,
    coinMult: 1.35,
    tag: '终极 +35%',
  },
];

const WEAPON_MAP = new Map(WEAPONS.map((w) => [w.id, w]));
const VALID_ROUND_SIZES = new Set([5, 10, 15]);
const VALID_DIFFICULTIES = new Set(['easy', 'normal', 'hard']);

let memoryFallbackRaw = null;

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function splitWordSyllables(cleanEn) {
  const word = String(cleanEn || '');
  if (word.length <= 2) return [word];
  if (word.length === 3) {
    return [word.slice(0, 1), word.slice(1)];
  }

  const vowels = /[aeiouy]/i;
  const breakPoints = [];
  for (let i = 1; i < word.length - 1; i++) {
    const prevIsVowel = vowels.test(word[i - 1]);
    const currIsVowel = vowels.test(word[i]);
    const nextIsVowel = vowels.test(word[i + 1]);
    if (prevIsVowel && !currIsVowel && nextIsVowel) {
      breakPoints.push(i);
    } else if (!prevIsVowel && !currIsVowel && i >= 2 && vowels.test(word[i - 2])) {
      breakPoints.push(i + 1);
    }
  }

  // Deduplicate and keep points within safe bounds [1, word.length - 1]
  const validBreaks = Array.from(new Set(breakPoints)).filter((idx) => idx >= 2 && idx <= word.length - 2);
  let chunks = [];

  if (validBreaks.length >= 2 && word.length >= 6) {
    const b1 = validBreaks[0];
    const b2 = validBreaks.find((b) => b - b1 >= 2) ?? validBreaks[validBreaks.length - 1];
    if (b2 > b1) {
      chunks = [word.slice(0, b1), word.slice(b1, b2), word.slice(b2)];
    } else {
      chunks = [word.slice(0, b1), word.slice(b1)];
    }
  } else if (validBreaks.length >= 1) {
    const midTarget = Math.floor(word.length / 2);
    let best = validBreaks[0];
    for (const bp of validBreaks) {
      if (Math.abs(bp - midTarget) < Math.abs(best - midTarget)) {
        best = bp;
      }
    }
    if (word.length >= 7) {
      const t1 = Math.max(2, Math.floor(word.length / 3));
      const t2 = Math.min(word.length - 2, Math.floor((word.length * 2) / 3));
      if (t2 > t1) {
        chunks = [word.slice(0, t1), word.slice(t1, t2), word.slice(t2)];
      }
    }
    if (chunks.length === 0) {
      chunks = [word.slice(0, best), word.slice(best)];
    }
  } else if (word.length >= 7) {
    const t1 = Math.floor(word.length / 3);
    const t2 = Math.floor((word.length * 2) / 3);
    chunks = [word.slice(0, t1), word.slice(t1, t2), word.slice(t2)];
  } else {
    const mid = Math.ceil(word.length / 2);
    chunks = [word.slice(0, mid), word.slice(mid)];
  }

  const filtered = chunks.filter(Boolean);
  if (filtered.join('') !== word || filtered.length < 2) {
    const mid = Math.ceil(word.length / 2);
    return [word.slice(0, mid), word.slice(mid)].filter(Boolean);
  }
  return filtered;
}

function inferTrickyPart(cleanEn) {
  const lower = String(cleanEn || '').toLowerCase();
  const match = lower.match(/(tion|igh|ear|air|oo|ee|ea|ai|ay|oa|ow|ou|ch|sh|th|ph|ck|qu|[aeiou]{2}|[aeiou])/);
  if (match) {
    const idx = match.index ?? 0;
    return cleanEn.slice(idx, idx + match[0].length);
  }
  if (cleanEn.length >= 3) return cleanEn.slice(1, 3);
  return cleanEn.slice(0, 1);
}

function sanitizeCustomWord(raw, idx) {
  if (!raw || typeof raw !== 'object') return null;
  const en = String(raw.en || '').trim().replace(/\s+/g, ' ');
  if (!en || !/[a-zA-Z]/.test(en)) return null;
  const cleanEn = en.replace(/\s+/g, '');
  const zh = String(raw.zh || '').trim() || '自定义词';
  let syllables = Array.isArray(raw.syllables) ? raw.syllables.map((s) => String(s)).filter(Boolean) : [];
  if (syllables.length === 0 || syllables.join('') !== cleanEn) {
    syllables = splitWordSyllables(cleanEn);
  }
  return {
    id: `custom-${idx}`,
    unitId: 'custom',
    en,
    zh,
    phonetic: '',
    emoji: '✨',
    syllables,
    tricky: String(raw.tricky || inferTrickyPart(cleanEn)),
  };
}

function ensureStoreShape(parsed) {
  const safe = parsed && typeof parsed === 'object' ? parsed : {};
  const rawProfile = safe.profile && typeof safe.profile === 'object' ? safe.profile : {};
  const rawArsenal = safe.arsenal && typeof safe.arsenal === 'object' ? safe.arsenal : {};
  const rawSettings = safe.settings && typeof safe.settings === 'object' ? safe.settings : {};

  const ownedSet = new Set(['classic']);
  if (Array.isArray(rawArsenal.owned)) {
    for (const id of rawArsenal.owned) {
      if (WEAPON_MAP.has(id)) ownedSet.add(id);
    }
  }
  const owned = Array.from(ownedSet);
  const equipped = ownedSet.has(rawArsenal.equipped) ? rawArsenal.equipped : 'classic';

  const favSet = new Set();
  if (Array.isArray(safe.favorites)) {
    for (const id of safe.favorites) {
      if (typeof id === 'string' && id.trim()) {
        favSet.add(id.trim());
      }
    }
  }

  const rawRoundSize = Number(rawSettings.roundSize);
  const roundSize = VALID_ROUND_SIZES.has(rawRoundSize) ? rawRoundSize : 10;
  const rawDifficulty = String(rawSettings.difficulty || '');
  const difficulty = VALID_DIFFICULTIES.has(rawDifficulty) ? rawDifficulty : 'normal';

  const customWords = [];
  if (Array.isArray(safe.customWords)) {
    safe.customWords.forEach((item) => {
      const normalized = sanitizeCustomWord(item, customWords.length);
      if (normalized) customWords.push(normalized);
    });
  }

  return {
    version: 1,
    cards: safe.cards && typeof safe.cards === 'object' ? safe.cards : {},
    stickers: safe.stickers && typeof safe.stickers === 'object' ? safe.stickers : {},
    daily: safe.daily && typeof safe.daily === 'object' ? safe.daily : {},
    profile: {
      xp: Math.max(0, Math.floor(Number(rawProfile.xp) || 0)),
      coins: Math.max(0, Math.floor(Number(rawProfile.coins) || 0)),
    },
    arsenal: {
      owned,
      equipped,
    },
    favorites: Array.from(favSet),
    settings: {
      roundSize,
      difficulty,
    },
    customWords,
  };
}

function createDefaultStore() {
  return ensureStoreShape(null);
}

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function loadStore() {
  let raw = null;
  const storage = getStorage();
  if (storage) {
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch {
      raw = memoryFallbackRaw;
    }
  } else {
    raw = memoryFallbackRaw;
  }

  if (!raw) {
    return createDefaultStore();
  }

  try {
    const parsed = JSON.parse(raw);
    return ensureStoreShape(parsed);
  } catch {
    return createDefaultStore();
  }
}

function saveStore(store) {
  const normalized = ensureStoreShape(store);
  const raw = JSON.stringify(normalized);
  memoryFallbackRaw = raw;
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, raw);
    } catch {
      // 隐私模式或配额不足时已保留内存降级副本
    }
  }
}

function hydrateCard(rawCard) {
  if (!rawCard || typeof rawCard !== 'object') {
    return createEmptyCard();
  }
  const empty = createEmptyCard();
  return {
    ...empty,
    ...rawCard,
    due: rawCard.due ? new Date(rawCard.due) : empty.due,
    last_review: rawCard.last_review ? new Date(rawCard.last_review) : undefined,
  };
}

function normalizeCardState(rawState) {
  if (!rawState || typeof rawState !== 'object') {
    return {
      card: createEmptyCard(),
      wrongCount: 0,
      rightCount: 0,
      streak: 0,
      mastered: false,
      lastWrongAt: null,
    };
  }
  return {
    card: hydrateCard(rawState.card),
    wrongCount: Number(rawState.wrongCount) || 0,
    rightCount: Number(rawState.rightCount) || 0,
    streak: Number(rawState.streak) || 0,
    mastered: Boolean(rawState.mastered),
    lastWrongAt: rawState.lastWrongAt ?? null,
  };
}

function serializeCardState(state) {
  return {
    card: {
      ...state.card,
      due: state.card.due instanceof Date ? state.card.due.toISOString() : state.card.due,
      last_review:
        state.card.last_review instanceof Date
          ? state.card.last_review.toISOString()
          : state.card.last_review,
    },
    wrongCount: state.wrongCount,
    rightCount: state.rightCount,
    streak: state.streak,
    mastered: state.mastered,
    lastWrongAt: state.lastWrongAt,
  };
}

function toPublicCardState(state) {
  return {
    card: state.card,
    wrongCount: state.wrongCount,
    rightCount: state.rightCount,
    mastered: state.mastered,
    lastWrongAt: state.lastWrongAt,
  };
}

function ensureDailyBucket(store, dateKey = getLocalDateKey()) {
  if (!store.daily[dateKey] || typeof store.daily[dateKey] !== 'object') {
    store.daily[dateKey] = {
      playSeconds: 0,
      words: 0,
      sessions: 0,
    };
  }
  const bucket = store.daily[dateKey];
  bucket.playSeconds = Number(bucket.playSeconds) || 0;
  bucket.words = Number(bucket.words) || 0;
  bucket.sessions = Number(bucket.sessions) || 0;
  return bucket;
}

const OUTCOME_TO_RATING = {
  correct: Rating.Good,
  hint: Rating.Hard,
  fast: Rating.Easy,
  wrong: Rating.Again,
};

function getCardState(wordId) {
  const store = loadStore();
  const state = normalizeCardState(store.cards[wordId]);
  return toPublicCardState(state);
}

function recordReview(wordId, outcome) {
  const rating = OUTCOME_TO_RATING[outcome] ?? Rating.Good;
  const now = new Date();
  const store = loadStore();
  const current = normalizeCardState(store.cards[wordId]);
  const scheduled = scheduler.next(current.card, now, rating);

  const nextState = {
    card: scheduled.card,
    wrongCount: current.wrongCount,
    rightCount: current.rightCount,
    streak: current.streak,
    mastered: current.mastered,
    lastWrongAt: current.lastWrongAt,
  };

  if (outcome === 'wrong') {
    nextState.wrongCount += 1;
    nextState.streak = 0;
    nextState.mastered = false;
    nextState.lastWrongAt = now.getTime();
  } else if (outcome === 'hint') {
    nextState.rightCount += 1;
    nextState.streak = Math.max(0, nextState.streak);
  } else {
    // 'correct' | 'fast'
    nextState.rightCount += 1;
    nextState.streak += 1;
    if (nextState.wrongCount === 0 || nextState.streak >= 2) {
      nextState.mastered = true;
    }
  }

  store.cards[wordId] = serializeCardState(nextState);
  saveStore(store);

  return toPublicCardState(nextState);
}

function sortWrongEntries(entries) {
  return entries.sort((a, b) => {
    const wrongTimeDiff = (Number(b.state.lastWrongAt) || 0) - (Number(a.state.lastWrongAt) || 0);
    if (wrongTimeDiff !== 0) return wrongTimeDiff;
    const wrongCountDiff = b.state.wrongCount - a.state.wrongCount;
    if (wrongCountDiff !== 0) return wrongCountDiff;
    return a.state.card.due.getTime() - b.state.card.due.getTime();
  });
}

function getWrongWords(unitId = null) {
  const store = loadStore();
  const candidates = unitId
    ? UNIT_MAP.get(unitId)?.words ?? []
    : [...ALL_WORDS, ...store.customWords];
  const wrongEntries = [];

  for (const word of candidates) {
    const state = normalizeCardState(store.cards[word.id]);
    if (state.wrongCount > 0 && !state.mastered) {
      wrongEntries.push({ word, state });
    }
  }

  return sortWrongEntries(wrongEntries).map((item) => item.word);
}

function selectRoundWords(unitId, count = 8, options = {}) {
  const targetCount = Math.max(1, Number(count) || 8);
  const { wrongOnly = false } = options || {};
  const store = loadStore();
  const nowMs = Date.now();
  const unit = unitId ? UNIT_MAP.get(unitId) : null;
  const unitWords = unit ? unit.words : ALL_WORDS;

  const picked = [];
  const pickedIds = new Set();

  const addWords = (list) => {
    for (const word of list) {
      if (picked.length >= targetCount) break;
      if (!pickedIds.has(word.id)) {
        pickedIds.add(word.id);
        picked.push(word);
      }
    }
  };

  if (wrongOnly) {
    const unitWrong = [];
    for (const word of unitWords) {
      const state = normalizeCardState(store.cards[word.id]);
      if (state.wrongCount > 0 && !state.mastered) {
        unitWrong.push({ word, state });
      }
    }
    addWords(sortWrongEntries(unitWrong).map((item) => item.word));

    if (picked.length < targetCount) {
      const globalWrong = [];
      for (const word of ALL_WORDS) {
        if (pickedIds.has(word.id)) continue;
        const state = normalizeCardState(store.cards[word.id]);
        if (state.wrongCount > 0 && !state.mastered) {
          globalWrong.push({ word, state });
        }
      }
      addWords(sortWrongEntries(globalWrong).map((item) => item.word));
    }

    if (picked.length < targetCount) {
      const anyWrongUnit = [];
      for (const word of unitWords) {
        if (pickedIds.has(word.id)) continue;
        const state = normalizeCardState(store.cards[word.id]);
        if (state.wrongCount > 0) {
          anyWrongUnit.push({ word, state });
        }
      }
      addWords(sortWrongEntries(anyWrongUnit).map((item) => item.word));
    }

    if (picked.length < targetCount) {
      addWords(unitWords);
    }

    return picked;
  }

  // 正常出题队列：1. 最近答错待巩固词 -> 2. FSRS 已到期词 -> 3. 未学新词 -> 4. 其余巩固词
  const wrongPriority = [];
  const duePriority = [];
  const unseenPriority = [];
  const reviewPriority = [];

  for (const word of unitWords) {
    const state = normalizeCardState(store.cards[word.id]);
    const isSeen = state.card.reps > 0 || state.rightCount > 0 || state.wrongCount > 0;

    if (!state.mastered && state.wrongCount > 0) {
      wrongPriority.push({ word, state });
    } else if (isSeen && state.card.due.getTime() <= nowMs) {
      duePriority.push({ word, state });
    } else if (!isSeen) {
      unseenPriority.push({ word, state });
    } else {
      reviewPriority.push({ word, state });
    }
  }

  sortWrongEntries(wrongPriority);
  duePriority.sort((a, b) => a.state.card.due.getTime() - b.state.card.due.getTime());
  reviewPriority.sort((a, b) => {
    if (a.state.mastered !== b.state.mastered) {
      return a.state.mastered ? 1 : -1;
    }
    return a.state.card.due.getTime() - b.state.card.due.getTime();
  });

  addWords(wrongPriority.map((item) => item.word));
  addWords(duePriority.map((item) => item.word));
  addWords(unseenPriority.map((item) => item.word));
  addWords(reviewPriority.map((item) => item.word));

  return picked;
}

function getUnitProgress(unitId) {
  const unit = UNIT_MAP.get(unitId);
  if (!unit) {
    return {
      total: 0,
      seen: 0,
      mastered: 0,
      wrongCount: 0,
      stickerUnlocked: false,
      bestStars: 0,
    };
  }

  const store = loadStore();
  let seen = 0;
  let mastered = 0;
  let wrongCount = 0;

  for (const word of unit.words) {
    const state = normalizeCardState(store.cards[word.id]);
    const isSeen = state.card.reps > 0 || state.rightCount > 0 || state.wrongCount > 0;
    if (isSeen) seen += 1;
    if (state.mastered) mastered += 1;
    if (state.wrongCount > 0 && !state.mastered) wrongCount += 1;
  }

  const stickerRecord = store.stickers[unitId];
  return {
    total: unit.words.length,
    seen,
    mastered,
    wrongCount,
    stickerUnlocked: Boolean(stickerRecord?.unlocked),
    bestStars: Number(stickerRecord?.bestStars) || 0,
  };
}

function unlockSticker(unitId, stars = 3) {
  const unit = UNIT_MAP.get(unitId);
  const store = loadStore();
  const clampedStars = Math.max(1, Math.min(3, Math.round(Number(stars) || 3)));
  const existing = store.stickers[unitId];

  const record = {
    unitId,
    unlocked: true,
    bestStars: Math.max(Number(existing?.bestStars) || 0, clampedStars),
    unlockedAt: existing?.unlockedAt || new Date().toISOString(),
  };

  store.stickers[unitId] = record;
  saveStore(store);

  return {
    ...record,
    ...(unit?.sticker || {}),
  };
}

function getUnlockedStickers() {
  const store = loadStore();
  const result = [];

  for (const unit of UNITS) {
    const record = store.stickers[unit.id];
    if (record?.unlocked) {
      result.push({
        unitId: unit.id,
        id: unit.sticker.id,
        name: unit.sticker.name,
        icon: unit.sticker.icon,
        desc: unit.sticker.desc,
        bestStars: Number(record.bestStars) || 0,
        unlockedAt: record.unlockedAt,
      });
    }
  }

  return result;
}

function recordSessionResult(summary = {}) {
  const store = loadStore();
  const bucket = ensureDailyBucket(store);
  const wordsDelta = Math.max(
    0,
    Number(summary.wordsCount ?? summary.correctCount ?? summary.total ?? 0) || 0
  );

  bucket.words += wordsDelta;
  bucket.sessions += 1;
  saveStore(store);

  const totalStickers = Object.values(store.stickers).filter((item) => item?.unlocked).length;

  return {
    todayWords: bucket.words,
    todaySessions: bucket.sessions,
    totalStickers,
  };
}

function getDailyPlaySeconds() {
  const store = loadStore();
  const bucket = ensureDailyBucket(store);
  return bucket.playSeconds;
}

function addDailyPlaySeconds(deltaSec) {
  const delta = Math.max(0, Number(deltaSec) || 0);
  const store = loadStore();
  const bucket = ensureDailyBucket(store);
  bucket.playSeconds += delta;
  saveStore(store);
  return bucket.playSeconds;
}

function computeProfile(rawProfile) {
  const xp = Math.max(0, Math.floor(Number(rawProfile?.xp) || 0));
  const coins = Math.max(0, Math.floor(Number(rawProfile?.coins) || 0));
  const level = Math.floor(xp / 100) + 1;
  const levelXp = xp % 100;
  return {
    xp,
    level,
    levelXp,
    nextLevelXp: 100,
    coins,
  };
}

function getProfile() {
  const store = loadStore();
  return computeProfile(store.profile);
}

function addReward({ xp = 0, coins = 0 } = {}) {
  const store = loadStore();
  const oldLevel = Math.floor(store.profile.xp / 100) + 1;
  const gainXp = Math.max(0, Math.floor(Number(xp) || 0));
  const gainCoins = Math.max(0, Math.floor(Number(coins) || 0));

  store.profile.xp += gainXp;
  store.profile.coins += gainCoins;
  saveStore(store);

  const nextProfile = computeProfile(store.profile);
  return {
    ...nextProfile,
    leveledUp: nextProfile.level > oldLevel,
  };
}

function formatArsenalState(store) {
  const equipped = store.arsenal.equipped;
  const weapon = WEAPON_MAP.get(equipped) || WEAPONS[0];
  return {
    owned: [...store.arsenal.owned],
    equipped: weapon.id,
    weapon,
    coins: store.profile.coins,
  };
}

function getArsenal() {
  const store = loadStore();
  return formatArsenalState(store);
}

function buyOrEquipWeapon(weaponId) {
  const weapon = WEAPON_MAP.get(weaponId);
  const store = loadStore();
  if (!weapon) {
    return {
      ok: false,
      reason: 'not_found',
      arsenal: formatArsenalState(store),
    };
  }

  if (store.arsenal.owned.includes(weapon.id)) {
    store.arsenal.equipped = weapon.id;
    saveStore(store);
    return {
      ok: true,
      reason: 'equipped',
      arsenal: formatArsenalState(store),
    };
  }

  if (store.profile.coins < weapon.price) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      arsenal: formatArsenalState(store),
    };
  }

  store.profile.coins -= weapon.price;
  store.arsenal.owned.push(weapon.id);
  store.arsenal.equipped = weapon.id;
  saveStore(store);

  return {
    ok: true,
    reason: 'purchased',
    arsenal: formatArsenalState(store),
  };
}

function toggleFavorite(wordId) {
  if (!wordId) return false;
  const store = loadStore();
  const idx = store.favorites.indexOf(wordId);
  let active = false;
  if (idx >= 0) {
    store.favorites.splice(idx, 1);
    active = false;
  } else {
    store.favorites.push(wordId);
    active = true;
  }
  saveStore(store);
  return active;
}

function isFavorite(wordId) {
  if (!wordId) return false;
  const store = loadStore();
  return store.favorites.includes(wordId);
}

function getFavoriteWords() {
  const store = loadStore();
  const customMap = new Map(store.customWords.map((w) => [w.id, w]));
  const result = [];
  for (const id of store.favorites) {
    const word = WORD_MAP.get(id) || customMap.get(id);
    if (word) result.push(word);
  }
  return result;
}

function getSettings() {
  const store = loadStore();
  return {
    roundSize: store.settings.roundSize,
    difficulty: store.settings.difficulty,
  };
}

function saveSettings(partial = {}) {
  const store = loadStore();
  if (partial && partial.roundSize !== undefined) {
    const num = Number(partial.roundSize);
    if (VALID_ROUND_SIZES.has(num)) {
      store.settings.roundSize = num;
    }
  }
  if (partial && partial.difficulty !== undefined) {
    const diff = String(partial.difficulty || '');
    if (VALID_DIFFICULTIES.has(diff)) {
      store.settings.difficulty = diff;
    }
  }
  saveStore(store);
  return {
    roundSize: store.settings.roundSize,
    difficulty: store.settings.difficulty,
  };
}

function getCustomWords() {
  const store = loadStore();
  return [...store.customWords];
}

function saveCustomWords(rawText) {
  const store = loadStore();
  const lines = String(rawText || '').split(/\r?\n/);
  const parsedWords = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    let enPart = '';
    let zhPart = '';
    if (line.includes('\t')) {
      const parts = line.split('\t');
      enPart = parts[0] || '';
      zhPart = parts.slice(1).join(' ').trim();
    } else if (line.includes(',') || line.includes('，')) {
      const idx = line.search(/[,，]/);
      enPart = line.slice(0, idx);
      zhPart = line.slice(idx + 1).trim();
    } else {
      enPart = line;
      zhPart = '';
    }

    const sanitized = sanitizeCustomWord(
      { en: enPart, zh: zhPart },
      parsedWords.length
    );
    if (sanitized) {
      parsedWords.push(sanitized);
    }
  }

  store.customWords = parsedWords;
  saveStore(store);

  return {
    ok: true,
    count: parsedWords.length,
    words: [...parsedWords],
  };
}


return {
  WEAPONS,
  getCardState,
  recordReview,
  selectRoundWords,
  getWrongWords,
  getUnitProgress,
  unlockSticker,
  getUnlockedStickers,
  recordSessionResult,
  getDailyPlaySeconds,
  addDailyPlaySeconds,
  getProfile,
  addReward,
  getArsenal,
  buyOrEquipWeapon,
  toggleFavorite,
  isFavorite,
  getFavoriteWords,
  getSettings,
  saveSettings,
  getCustomWords,
  saveCustomWords,
  WORD_MAP,
};

  })(__tsFsrs, __wordsG3);

  const __audio = (function (wordAudioMapMod) {
    const { WORD_AUDIO_MAP } = wordAudioMapMod;
/**
 * 《小鱼书包·单词彩墨水枪》音频与语音子系统 (纯 ESM)
 * - 12 个 Kenney CC0 音效（WebAudio buffer 优先，自动降级 HTMLAudio / 合成短音）
 * - Web Audio 钢琴升调连击音阶 + 水枪气泡发射/弹回合成音效 + 8 小节轻快马林巴循环 BGM
 * - 8 条豆包 Seed-TTS 2.0 中文语音（1.2s 防重叠冷却 + zh-CN speechSynthesis 降级）
 * - 英语单词/例句双通道发音（离线 WORD_AUDIO_MAP 优先 + en-US speechSynthesis 超时兜底）
 */

const SFX_WHITELIST = new Set([
  'click',
  'type',
  'error',
  'reload',
  'impact',
  'hurt',
  'shield',
  'combo',
  'support',
  'success',
  'failure',
  'low_health',
]);


const VOICE_FALLBACK_TEXT = {
  praise_1: '太棒啦，一发命中！',
  praise_2: '连击太帅啦，彩墨彩虹大爆发！',
  praise_3: '这都能秒答，你明明早就记住啦！',
  encourage_1: '差一点点就打中啦，再听一遍读音！',
  encourage_2: '别着急，点小喇叭再听一次吧！',
  skill: '文具魔法大招准备好啦！',
  boss: '瞌睡大墨水怪来啦，一起给它放放气！',
  victory: '闯关成功，快领走你的专属贴纸勋章！',
};

const COMBO_FREQS = [523.25, 587.33, 659.25, 698.46]; // C5, D5, E5, F5
const SUNNY_CHORD = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

// 8 小节（每小节 4 个八分音符 = 32 步）轻快温柔 C 大调五声马林巴循环（Hz, 0 表示休止）
const BGM_MELODY_HZ = [
  // Bar 1 (C)
  523.25, 659.25, 783.99, 659.25,
  // Bar 2 (G)
  587.33, 783.99, 880.0, 783.99,
  // Bar 3 (Am)
  659.25, 523.25, 587.33, 659.25,
  // Bar 4 (F -> G)
  523.25, 0, 587.33, 659.25,
  // Bar 5 (C)
  783.99, 659.25, 523.25, 659.25,
  // Bar 6 (Dm7)
  698.46, 587.33, 659.25, 783.99,
  // Bar 7 (G)
  880.0, 783.99, 659.25, 587.33,
  // Bar 8 (C)
  523.25, 659.25, 523.25, 0,
];

const BGM_BASS_HZ = [
  // 每小节第 1、3 拍的温柔低音衬托（按 32 步索引对齐）
  261.63, 0, 392.0, 0,
  196.0, 0, 293.66, 0,
  220.0, 0, 329.63, 0,
  174.61, 0, 196.0, 0,
  261.63, 0, 392.0, 0,
  293.66, 0, 349.23, 0,
  196.0, 0, 293.66, 0,
  261.63, 0, 196.0, 0,
];

const hasWindow = typeof window !== 'undefined';

let ctx = null;
let masterGain = null;
let sfxPreloadPromise = null;
let fetchDecodeBlocked = false;

const sfxBuffers = new Map();
const htmlAudioPool = new Map();

let muted = false;
let bgmOn = false;
let bgmTimer = null;
let bgmStep = 0;
let bgmNextTime = 0;
let bgmGain = null;

let lastVoiceAt = 0;
let currentVoiceAudio = null;
let currentWordAudio = null;

function ensureContext() {
  if (!hasWindow) return null;
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 1;
    masterGain.connect(ctx.destination);
    return ctx;
  } catch {
    ctx = null;
    masterGain = null;
    return null;
  }
}

async function resumeContext() {
  const c = ensureContext();
  if (!c) return null;
  try {
    if (c.state === 'suspended') {
      await c.resume();
    }
  } catch {
    return null;
  }
  return c;
}

function getDestination(c) {
  return masterGain || c.destination;
}

async function loadSfxBuffer(name) {
  if (sfxBuffers.has(name)) return sfxBuffers.get(name);
  if (hasWindow && window.location && window.location.protocol === 'file:') {
    fetchDecodeBlocked = true;
    return null;
  }
  if (fetchDecodeBlocked || typeof fetch !== 'function') return null;
  const c = ensureContext();
  if (!c) return null;

  try {
    const res = await fetch(`assets/sfx/${name}.ogg`);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    const buf = await c.decodeAudioData(arr);
    sfxBuffers.set(name, buf);
    return buf;
  } catch {
    // 在 file:// 或无解码器环境下停止重复 fetch 报错
    if (hasWindow && window.location && window.location.protocol === 'file:') {
      fetchDecodeBlocked = true;
    }
    return null;
  }
}

function playHtmlAudioSfx(name, volume = 0.7, rate = 1) {
  if (!hasWindow || typeof Audio === 'undefined') return false;
  try {
    let pool = htmlAudioPool.get(name);
    if (!pool) {
      pool = [];
      htmlAudioPool.set(name, pool);
    }
    let el = pool.find((a) => a.paused || a.ended);
    if (!el) {
      el = new Audio(`assets/sfx/${name}.ogg`);
      el.preload = 'auto';
      if (pool.length < 4) pool.push(el);
    }
    el.currentTime = 0;
    el.volume = Math.max(0, Math.min(1, volume));
    el.playbackRate = Math.max(0.5, Math.min(2, rate));
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
    return true;
  } catch {
    return false;
  }
}

function playSynthSfxFallback(name) {
  const c = ensureContext();
  if (!c || c.state !== 'running') return;
  const now = c.currentTime;
  const freqMap = {
    click: [660, 880, 0.05],
    type: [520, 620, 0.04],
    error: [260, 180, 0.14],
    reload: [360, 540, 0.12],
    impact: [320, 140, 0.11],
    hurt: [240, 120, 0.16],
    shield: [440, 660, 0.15],
    combo: [587, 880, 0.14],
    support: [523, 784, 0.16],
    success: [523, 1046, 0.22],
    failure: [330, 196, 0.24],
    low_health: [440, 330, 0.14],
  };
  const [f1, f2, dur] = freqMap[name] || [480, 600, 0.08];
  try {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(getDestination(c));
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {
    // 静默忽略
  }
}

function playPianoTone(c, freq, startTime, duration = 0.28, peakGain = 0.22) {
  const dest = getDestination(c);

  const oscSine = c.createOscillator();
  const oscTri = c.createOscillator();
  const gain = c.createGain();

  oscSine.type = 'sine';
  oscSine.frequency.setValueAtTime(freq, startTime);

  oscTri.type = 'triangle';
  oscTri.frequency.setValueAtTime(freq, startTime);

  const triMix = c.createGain();
  triMix.gain.value = 0.45;

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(peakGain * 0.45, startTime + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscSine.connect(gain);
  oscTri.connect(triMix);
  triMix.connect(gain);
  gain.connect(dest);

  oscSine.start(startTime);
  oscTri.start(startTime);
  oscSine.stop(startTime + duration + 0.02);
  oscTri.stop(startTime + duration + 0.02);
}

function speakViaSynthesis(text, { lang = 'en-US', rate = 0.88, pitch = 1.05, volume = 1, onEnd, timeoutMs, queue = false } = {}) {
  const finishOnce = (() => {
    let done = false;
    return (ok) => {
      if (done) return;
      done = true;
      if (typeof onEnd === 'function') {
        try {
          onEnd(ok);
        } catch {
          // 忽略回调异常
        }
      }
    };
  })();

  const cleanText = String(text || '').trim();
  if (!cleanText || !hasWindow || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
    finishOnce(false);
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    let settled = false;
    let timer = null;

    const done = (ok) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      finishOnce(ok);
      resolve(ok);
    };

    try {
      const synth = window.speechSynthesis;
      const hadPending = Boolean(synth.speaking || synth.pending);
      if (!queue && hadPending) {
        try {
          synth.cancel();
        } catch {
          // 忽略 cancel 异常
        }
      }

      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.volume = Math.max(0, Math.min(1, volume));

      try {
        const voices = synth.getVoices ? synth.getVoices() : [];
        if (voices && voices.length > 0) {
          const prefix = lang.toLowerCase().slice(0, 2);
          const exact = voices.find((v) => v.lang && v.lang.toLowerCase() === lang.toLowerCase());
          const fuzzy = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
          if (exact || fuzzy) utter.voice = exact || fuzzy;
        }
      } catch {
        // 忽略语音列表获取异常
      }

      const maxWait = timeoutMs || Math.max(1800, Math.min(6500, cleanText.length * 150 + 1200));
      timer = setTimeout(() => done(false), maxWait);

      utter.onend = () => done(true);
      utter.onerror = () => done(false);

      if (hadPending && !queue) {
        setTimeout(() => {
          if (!settled) {
            try { synth.speak(utter); } catch { done(false); }
          }
        }, 45);
      } else {
        synth.speak(utter);
      }
    } catch {
      done(false);
    }
  });
}

function scheduleMarimbaNote(c, freq, time, duration, volume) {
  if (!freq || !bgmGain) return;
  const osc = c.createOscillator();
  const noteGain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);

  noteGain.gain.setValueAtTime(0.0001, time);
  noteGain.gain.linearRampToValueAtTime(volume, time + 0.01);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(noteGain);
  noteGain.connect(bgmGain);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

function tickBgmScheduler() {
  if (!bgmOn || muted || !ctx || ctx.state !== 'running') return;
  const stepDur = 0.28; // ~107 BPM 八分音符，轻快不急躁
  const lookAhead = 0.25;

  while (bgmNextTime < ctx.currentTime + lookAhead) {
    const idx = bgmStep % BGM_MELODY_HZ.length;
    const mel = BGM_MELODY_HZ[idx];
    const bass = BGM_BASS_HZ[idx];
    if (mel > 0) scheduleMarimbaNote(ctx, mel, bgmNextTime, 0.24, 0.055);
    if (bass > 0) scheduleMarimbaNote(ctx, bass, bgmNextTime, 0.36, 0.032);
    bgmNextTime += stepDur;
    bgmStep = (bgmStep + 1) % BGM_MELODY_HZ.length;
  }
}

async function startBgmLoop() {
  if (!bgmOn || muted) return;
  const c = await resumeContext();
  if (!c || !bgmOn || muted) return;

  if (!bgmGain) {
    bgmGain = c.createGain();
    bgmGain.gain.value = 1;
    bgmGain.connect(getDestination(c));
  }
  if (bgmTimer) return;

  bgmStep = 0;
  bgmNextTime = c.currentTime + 0.05;
  tickBgmScheduler();
  bgmTimer = setInterval(tickBgmScheduler, 90);
}

function stopBgmLoop() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

const audio = {
  /** 首次用户手势时恢复/初始化 AudioContext 并预加载常用音效 buffer */
  async unlock() {
    try {
      const c = await resumeContext();
      if (c && c.state === 'running') {
        try {
          const silentBuf = c.createBuffer(1, 1, 22050);
          const src = c.createBufferSource();
          src.buffer = silentBuf;
          src.connect(c.destination);
          src.start(0);
        } catch {
          // 忽略静音解锁异常
        }
      }
      if (!sfxPreloadPromise) {
        sfxPreloadPromise = Promise.allSettled(
          Array.from(SFX_WHITELIST).map((name) => loadSfxBuffer(name)),
        );
      }
      await sfxPreloadPromise;
      if (bgmOn && !muted) {
        startBgmLoop();
      }
    } catch {
      // 无音频环境绝不抛错
    }
  },

  /** 播放白名单内的 Kenney CC0 .ogg 音效 */
  playSfx(name, opts = {}) {
    if (muted) return;
    const clean = String(name || '').replace(/\.ogg$/i, '').trim();
    if (!SFX_WHITELIST.has(clean)) return;

    const volume = typeof opts.volume === 'number' ? opts.volume : 0.7;
    const rate = typeof opts.rate === 'number' ? opts.rate : (typeof opts.playbackRate === 'number' ? opts.playbackRate : 1);

    const buf = sfxBuffers.get(clean);
    const c = ensureContext();
    if (buf && c && c.state === 'running') {
      try {
        const src = c.createBufferSource();
        const gain = c.createGain();
        src.buffer = buf;
        src.playbackRate.value = Math.max(0.5, Math.min(2, rate));
        gain.gain.value = Math.max(0, Math.min(1.5, volume));
        src.connect(gain);
        gain.connect(getDestination(c));
        src.start(0);
        return;
      } catch {
        // 降级到 HTMLAudio
      }
    }

    if (c && !buf && !fetchDecodeBlocked) {
      loadSfxBuffer(clean);
    }

    if (!playHtmlAudioSfx(clean, volume, rate)) {
      playSynthSfxFallback(clean);
    }
  },

  /** 钢琴般升调音阶连击反馈（5 连击及以上阳光和弦琶音爆开） */
  playComboNote(combo = 1) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    try {
      const now = c.currentTime;
      const n = Number(combo) || 1;
      if (n >= 5) {
        SUNNY_CHORD.forEach((freq, i) => {
          playPianoTone(c, freq, now + i * 0.03, 0.38, 0.16);
        });
      } else {
        const idx = Math.max(0, Math.min(3, n - 1));
        playPianoTone(c, COMBO_FREQS[idx], now, 0.28, 0.22);
      }
    } catch {
      // 静默忽略
    }
  },

  /** 水枪发射 Q 弹气泡合成音效（按装备水枪区分：classic / twin_cyan / lava_cannon / prism_ult） */
  playBubbleLaunch(weaponId = 'classic') {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    try {
      const now = c.currentTime;
      const wid = String(weaponId || 'classic');

      if (wid === 'twin_cyan') {
        [0, 0.055].forEach((offset) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          const t0 = now + offset;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, t0);
          osc.frequency.exponentialRampToValueAtTime(1080, t0 + 0.08);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.18, t0 + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
          osc.connect(gain);
          gain.connect(getDestination(c));
          osc.start(t0);
          osc.stop(t0 + 0.1);
        });
        return;
      }

      if (wid === 'lava_cannon') {
        const oscSaw = c.createOscillator();
        const oscSub = c.createOscillator();
        const filter = c.createBiquadFilter();
        const gain = c.createGain();
        oscSaw.type = 'sawtooth';
        oscSaw.frequency.setValueAtTime(190, now);
        oscSaw.frequency.exponentialRampToValueAtTime(68, now + 0.17);
        oscSub.type = 'sine';
        oscSub.frequency.setValueAtTime(140, now);
        oscSub.frequency.exponentialRampToValueAtTime(52, now + 0.17);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(780, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.17);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.016);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);

        oscSaw.connect(filter);
        oscSub.connect(filter);
        filter.connect(gain);
        gain.connect(getDestination(c));
        oscSaw.start(now);
        oscSub.start(now);
        oscSaw.stop(now + 0.18);
        oscSub.stop(now + 0.18);
        return;
      }

      if (wid === 'frost_lance') {
        [1180, 1760].forEach((freq, idx) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = idx === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.13);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.15, now + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
          osc.connect(gain);
          gain.connect(getDestination(c));
          osc.start(now);
          osc.stop(now + 0.14);
        });
        return;
      }

      if (wid === 'bubble_gatling') {
        [0, 0.045, 0.09, 0.135].forEach((offset, idx) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          const t0 = now + offset;
          const base = 380 + idx * 75;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base, t0);
          osc.frequency.exponentialRampToValueAtTime(base * 1.85, t0 + 0.065);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.15, t0 + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
          osc.connect(gain);
          gain.connect(getDestination(c));
          osc.start(t0);
          osc.stop(t0 + 0.075);
        });
        return;
      }

      if (wid === 'volt_whip') {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(840, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(gain);
        gain.connect(getDestination(c));
        osc.start(now);
        osc.stop(now + 0.17);
        return;
      }

      if (wid === 'galaxy_nova') {
        [180, 360, 720].forEach((freq) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.55, now + 0.21);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
          osc.connect(gain);
          gain.connect(getDestination(c));
          osc.start(now);
          osc.stop(now + 0.22);
        });
        return;
      }

      if (wid === 'prism_ult') {
        [660, 990, 1320].forEach((baseFreq, idx) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          osc.type = idx === 1 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(baseFreq, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.38, now + 0.18);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.11, now + 0.014);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
          osc.connect(gain);
          gain.connect(getDestination(c));
          osc.start(now);
          osc.stop(now + 0.19);
        });
        return;
      }

      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.11);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(getDestination(c));
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // 静默忽略
    }
  },

  /** 敌方发射攻击弹幕时的短促警示下扫音效 */
  playEnemyLaunch() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    try {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.14);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(getDestination(c));
      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // 静默忽略
    }
  },

  /** 答错弹回 Q 弹泡泡合成音效（420Hz -> 260Hz -> 340Hz，0.16s） */
  playBubbleBounce() {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    try {
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.16);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

      osc.connect(gain);
      gain.connect(getDestination(c));
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {
      // 静默忽略
    }
  },

  /** 播放英语单词或例句发音（优先查 WORD_AUDIO_MAP，缺省走 en-US speechSynthesis） */
  speakWord(wordOrText, opts = {}) {
    const text = String(wordOrText || '').trim();
    const onEnd = typeof opts.onEnd === 'function' ? opts.onEnd : null;

    if (!text || (muted && !opts.ignoreMute)) {
      if (onEnd) {
        try { onEnd(false); } catch {}
      }
      return Promise.resolve(false);
    }

    // 英语朗读优先：立即停掉正在播报的中文旁白与残余合成语音，防止双声道撞车
    if (currentVoiceAudio) {
      try { currentVoiceAudio.pause(); } catch {}
      currentVoiceAudio = null;
    }
    if (hasWindow && window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
      try { window.speechSynthesis.cancel(); } catch {}
    }

    const mapKey = text.toLowerCase();
    const mappedFile = WORD_AUDIO_MAP[mapKey];
    const synthFallback = () =>
      speakViaSynthesis(text, {
        lang: opts.lang || 'en-US',
        rate: opts.rate || 0.88,
        pitch: opts.pitch ?? 1.05,
        volume: opts.volume ?? 1,
        onEnd: (ok) => {
          if (!ok && !muted) {
            this.playSfx('support', { volume: 0.4 });
          }
          if (onEnd) {
            try { onEnd(ok); } catch {}
          }
        },
        timeoutMs: opts.timeoutMs,
        queue: opts.queue,
      });

    if (mappedFile && hasWindow && typeof Audio !== 'undefined') {
      const src = /^(?:assets\/|\.\/|\/|https?:)/i.test(mappedFile)
        ? mappedFile
        : `assets/audio/${mappedFile}`;
      return new Promise((resolve) => {
        let settled = false;
        let timer = null;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          if (onEnd) {
            try { onEnd(ok); } catch {}
          }
          resolve(ok);
        };

        try {
          if (currentWordAudio) {
            currentWordAudio.pause();
            currentWordAudio = null;
          }
          const el = new Audio(src);
          el.volume = Math.max(0, Math.min(1, opts.volume ?? 1));
          currentWordAudio = el;
          timer = setTimeout(() => finish(false), opts.timeoutMs || 5000);
          el.onended = () => finish(true);
          el.onerror = () => {
            if (settled) return;
            settled = true;
            if (timer) clearTimeout(timer);
            synthFallback().then(resolve);
          };
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (!settled && el.onerror) el.onerror();
            });
          }
        } catch {
          if (settled) return;
          settled = true;
          if (timer) clearTimeout(timer);
          synthFallback().then(resolve);
        }
      });
    }

    return synthFallback();
  },

  /** 播放小鱼中文短语音（assets/audio/voice_${key}.mp3，含 1.2s 防重叠冷却与 zh-CN 降级） */
  playVoice(key, fallbackText = '') {
    if (muted) return Promise.resolve(false);
    if (currentWordAudio && !currentWordAudio.paused && !currentWordAudio.ended) {
      return Promise.resolve(false);
    }
    const cleanKey = String(key || '').replace(/^voice_/i, '').replace(/\.mp3$/i, '').trim();
    if (!cleanKey) return Promise.resolve(false);

    const nowMs = Date.now();
    if (nowMs - lastVoiceAt < 1200) {
      return Promise.resolve(false);
    }
    lastVoiceAt = nowMs;

    const fbText = fallbackText || VOICE_FALLBACK_TEXT[cleanKey] || '';
    const src = `assets/audio/voice_${cleanKey}.mp3`;

    if (!hasWindow || typeof Audio === 'undefined') {
      return speakViaSynthesis(fbText, { lang: 'zh-CN', rate: 0.96, pitch: 1.08 });
    }

    return new Promise((resolve) => {
      let settled = false;
      let timer = null;

      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        resolve(ok);
      };

      const fallback = () => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        speakViaSynthesis(fbText, { lang: 'zh-CN', rate: 0.96, pitch: 1.08 }).then(resolve);
      };

      try {
        if (currentVoiceAudio) {
          currentVoiceAudio.pause();
          currentVoiceAudio = null;
        }
        const el = new Audio(src);
        currentVoiceAudio = el;
        timer = setTimeout(() => finish(false), 6000);
        el.onended = () => finish(true);
        el.onerror = fallback;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(fallback);
        }
      } catch {
        fallback();
      }
    });
  },

  /** 切换静音状态，返回最新静音布尔值 */
  toggleMute() {
    muted = !muted;
    if (masterGain && ctx) {
      try {
        masterGain.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime);
      } catch {
        // 忽略
      }
    }
    if (muted) {
      stopBgmLoop();
      if (currentVoiceAudio) {
        try { currentVoiceAudio.pause(); } catch {}
      }
      if (currentWordAudio) {
        try { currentWordAudio.pause(); } catch {}
      }
      if (hasWindow && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    } else if (bgmOn) {
      startBgmLoop();
    }
    return muted;
  },

  /** 获取当前是否静音 */
  isMuted() {
    return muted;
  },

  /** 切换 8 小节马林巴轻快背景音（默认关闭），返回最新开关布尔值 */
  toggleBgm() {
    bgmOn = !bgmOn;
    if (bgmOn && !muted) {
      startBgmLoop();
    } else {
      stopBgmLoop();
    }
    return bgmOn;
  },

  /** 获取背景音乐是否开启 */
  isBgmOn() {
    return bgmOn;
  },
};

return { WORD_AUDIO_MAP, audio };

  })(__wordAudioMap);

  const __vfx = (function () {
/**
 * 《小鱼书包·单词彩墨水枪》Splatoon 潮玩彩墨竞技场 Canvas 2D 引擎
 * - 干净待机（锁定 idle1 + 自然地面接触阴影）
 * - 真实受击演出：50ms 顿帧 + hit 受击后仰帧(0.34s) + source-atop 白光闪烁 + 晕眩星/汗滴 + hit->deflate/rainbow 状态机
 * - 三大技能特效：全息六边形护盾展开/格挡、激光扫描十字准星、5连发彩虹齐射速度线大招
 * - 水枪皮肤外观联动 + Boss 阶段横幅 & 完美打断波纹爆发
 */

const NEON_INK_COLORS = ['#00E5FF', '#C6FF00', '#FF5E3A', '#B44CFF', '#FFC312'];
const RAINBOW_COLORS = ['#00E5FF', '#C6FF00', '#FFC312', '#FF5E3A', '#B44CFF'];

function loadImgSafe(src, fallbackSrc = null) {
  const entry = { img: null, ready: false, failed: false, src };
  if (typeof Image === 'undefined') return entry;
  const img = new Image();
  img.onload = () => {
    entry.ready = img.naturalWidth > 0;
  };
  img.onerror = () => {
    if (fallbackSrc && entry.src !== fallbackSrc) {
      entry.src = fallbackSrc;
      img.src = fallbackSrc;
      return;
    }
    entry.failed = true;
    entry.ready = false;
  };
  img.src = src;
  entry.img = img;
  return entry;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawStar(ctx, x, y, r, rot, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const a2 = a1 + Math.PI / 5;
    const rx1 = Math.cos(a1) * r;
    const ry1 = Math.sin(a1) * r;
    const rx2 = Math.cos(a2) * (r * 0.44);
    const ry2 = Math.sin(a2) * (r * 0.44);
    if (i === 0) ctx.moveTo(rx1, ry1);
    else ctx.lineTo(rx1, ry1);
    ctx.lineTo(rx2, ry2);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#121826';
  ctx.stroke();
  ctx.restore();
}

function drawHexagon(ctx, cx, cy, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = rot + (i * Math.PI) / 3;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

class VfxStage {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;

    this.width = 960;
    this.height = 340;
    this.dpr = 1;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.destroyed = false;

    this._flashCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    this._flashCtx = this._flashCanvas ? this._flashCanvas.getContext('2d') : null;

    this.assets = {
      bg: loadImgSafe('assets/bg/stage_arena.jpg', 'assets/bg/stage_desk.jpg'),
      hero: {
        portrait: loadImgSafe('assets/sprites/hero/portrait.png'),
        idle1: loadImgSafe('assets/sprites/hero/idle-1.png'),
        idle2: loadImgSafe('assets/sprites/hero/idle-2.png'),
        shoot1: loadImgSafe('assets/sprites/hero/shoot-1.png'),
        shoot2: loadImgSafe('assets/sprites/hero/shoot-2.png'),
        shoot3: loadImgSafe('assets/sprites/hero/shoot-3.png'),
        shoot4: loadImgSafe('assets/sprites/hero/shoot-4.png'),
        cheer1: loadImgSafe('assets/sprites/hero/cheer-1.png'),
        cheer2: loadImgSafe('assets/sprites/hero/cheer-2.png'),
      },
      slime: {
        idle: loadImgSafe('assets/sprites/slime/idle.png'),
        hit: loadImgSafe('assets/sprites/slime/hit.png'),
        rainbow: loadImgSafe('assets/sprites/slime/rainbow.png'),
        tease: loadImgSafe('assets/sprites/slime/tease.png'),
      },
      enemies: {
        slime: {
          idle: loadImgSafe('assets/sprites/slime/idle.png'),
          hit: loadImgSafe('assets/sprites/slime/hit.png'),
          rainbow: loadImgSafe('assets/sprites/slime/rainbow.png'),
          tease: loadImgSafe('assets/sprites/slime/tease.png'),
        },
        enemy_bot: {
          idle: loadImgSafe('assets/sprites/enemy_bot/idle.png', 'assets/sprites/slime/idle.png'),
          hit: loadImgSafe('assets/sprites/enemy_bot/hit.png', 'assets/sprites/slime/hit.png'),
          rainbow: loadImgSafe('assets/sprites/enemy_bot/rainbow.png', 'assets/sprites/slime/rainbow.png'),
          tease: loadImgSafe('assets/sprites/enemy_bot/tease.png', 'assets/sprites/slime/tease.png'),
        },
        enemy_skate: {
          idle: loadImgSafe('assets/sprites/enemy_skate/idle.png', 'assets/sprites/slime/idle.png'),
          hit: loadImgSafe('assets/sprites/enemy_skate/hit.png', 'assets/sprites/slime/hit.png'),
          rainbow: loadImgSafe('assets/sprites/enemy_skate/rainbow.png', 'assets/sprites/slime/rainbow.png'),
          tease: loadImgSafe('assets/sprites/enemy_skate/tease.png', 'assets/sprites/slime/tease.png'),
        },
        enemy_jelly: {
          idle: loadImgSafe('assets/sprites/enemy_jelly/idle.png', 'assets/sprites/slime/idle.png'),
          hit: loadImgSafe('assets/sprites/enemy_jelly/hit.png', 'assets/sprites/slime/hit.png'),
          rainbow: loadImgSafe('assets/sprites/enemy_jelly/rainbow.png', 'assets/sprites/slime/rainbow.png'),
          tease: loadImgSafe('assets/sprites/enemy_jelly/tease.png', 'assets/sprites/slime/tease.png'),
        },
      },
      boss: {
        charge: loadImgSafe('assets/sprites/boss/charge.png'),
        hit: loadImgSafe('assets/sprites/boss/hit.png'),
        deflate: loadImgSafe('assets/sprites/boss/deflate.png'),
        rainbow: loadImgSafe('assets/sprites/boss/rainbow.png'),
      },
      bosses: {
        boss_dj: {
          charge: loadImgSafe('assets/sprites/boss/charge.png'),
          hit: loadImgSafe('assets/sprites/boss/hit.png'),
          deflate: loadImgSafe('assets/sprites/boss/deflate.png'),
          rainbow: loadImgSafe('assets/sprites/boss/rainbow.png'),
        },
        boss_octo: {
          charge: loadImgSafe('assets/sprites/boss_octo/charge.png', 'assets/sprites/boss/charge.png'),
          hit: loadImgSafe('assets/sprites/boss_octo/hit.png', 'assets/sprites/boss/hit.png'),
          deflate: loadImgSafe('assets/sprites/boss_octo/deflate.png', 'assets/sprites/boss/deflate.png'),
          rainbow: loadImgSafe('assets/sprites/boss_octo/rainbow.png', 'assets/sprites/boss/rainbow.png'),
        },
        boss_dino: {
          charge: loadImgSafe('assets/sprites/boss_dino/charge.png', 'assets/sprites/boss/charge.png'),
          hit: loadImgSafe('assets/sprites/boss_dino/hit.png', 'assets/sprites/boss/hit.png'),
          deflate: loadImgSafe('assets/sprites/boss_dino/deflate.png', 'assets/sprites/boss/deflate.png'),
          rainbow: loadImgSafe('assets/sprites/boss_dino/rainbow.png', 'assets/sprites/boss/rainbow.png'),
        },
      },
    };

    this.state = {
      combo: 0,
      hasShield: false,
      heroHp: 100,
      heroMaxHp: 100,
      heroHurtFlash: 0,
      heroMode: 'idle', // idle | shoot | cheer
      heroTimer: 0,
      heroRecoilX: 0,
      muzzleFlash: 0,

      weaponStyle: {
        id: 'classic',
        colors: ['#00D2FF', '#FF7A00'],
      },

      enemyType: 'slime', // slime | boss
      enemyArchetype: 'normal', // normal | elite | raider | boss
      enemySkin: 'slime', // slime | enemy_bot | enemy_skate | enemy_jelly | boss_dj | boss_octo | boss_dino
      enemyName: '街头涂鸦小恶魔',
      enemyMode: 'idle', // idle | hit | rainbow | tease | charge | deflate
      enemyModeTimer: 0,
      enemyHitFlash: 0,
      hitStopTimer: 0,

      hp: 1,
      maxHp: 1,
      hpTrail: 1,
      hpTrailHold: 0,
      hpTrailSpeed: 0,
      enemyKnockX: 0,
      enemyLungeX: 0,
      enemySquashTime: 0,
      enemyVisible: true,

      enemyRhythm: 6.5,
      enemyRhythmMax: 6.5,
      enemyRhythmPaused: 0,

      bossInflate: 0,
      bossMaxInflate: 10,
      bossPauseRemaining: 0,
      bossActive: false,

      shakeTime: 0,
      shakeMaxTime: 0.16,
      shakeAmp: 0,

      shieldCastTimer: 0,
      shieldBlockTimer: 0,
      scanLockTimer: 0,
      ultBannerTimer: 0,
      rainbowBeamTimer: 0,
      interruptTimer: 0,
      lowHpPulse: 0,
      prismBeam: {
        timer: 0,
        maxTimer: 0.42,
        x1: 0,
        y1: 0,
        x2: 0,
        y2: 0,
      },
      phaseBanner: {
        timer: 0,
        maxTimer: 1.1,
        phaseNum: 1,
        title: '',
      },
    };

    this.inkSplatters = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.shockwaves = [];
    this.lightningArcs = [];
    this.confetti = this._initConfetti();

    this._bindResize();
    this.start();
  }

  _initConfetti() {
    const items = [];
    for (let i = 0; i < 28; i++) {
      items.push({
        x: Math.random(),
        y: Math.random(),
        speed: 0.16 + Math.random() * 0.24,
        size: 5 + Math.random() * 5,
        color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
        phase: Math.random() * Math.PI * 2,
      });
    }
    return items;
  }

  _bindResize() {
    this.resize();
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.canvas.parentElement);
    }
    this._onWinResize = () => this.resize();
    window.addEventListener('resize', this._onWinResize);
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement
      ? this.canvas.parentElement.getBoundingClientRect()
      : this.canvas.getBoundingClientRect();
    if (!rect || rect.width < 10 || rect.height < 10) return;
    const w = Math.max(120, Math.floor(rect.width));
    const h = Math.max(80, Math.floor(rect.height));
    const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const loop = (now) => {
      if (this.destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  destroy() {
    this.destroyed = true;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this._ro) {
      this._ro.disconnect();
      this._ro = null;
    }
    if (this._onWinResize) {
      window.removeEventListener('resize', this._onWinResize);
    }
  }

  resetArenaInk() {
    this.inkSplatters = [];
  }

  setWeaponStyle(weapon) {
    if (!weapon || typeof weapon !== 'object') return;
    this.state.weaponStyle = {
      id: weapon.id || 'classic',
      colors: Array.isArray(weapon.colors) && weapon.colors.length > 0 ? [...weapon.colors] : ['#00D2FF', '#FF7A00'],
    };
  }

  setHeroHp(hp, maxHp = 100) {
    const prev = this.state.heroHp;
    this.state.heroMaxHp = Math.max(1, Number(maxHp) || 100);
    this.state.heroHp = Math.max(0, Math.min(this.state.heroMaxHp, Number(hp) || 0));
    if (this.state.heroHp < prev) {
      this.state.heroHurtFlash = 0.28;
    }
  }

  setEnemyRhythm(remaining, maxSeconds = 12, pausedSeconds = 0) {
    this.state.enemyRhythm = Math.max(0, Number(remaining) || 0);
    this.state.enemyRhythmMax = Math.max(1, Number(maxSeconds) || 12);
    this.state.enemyRhythmPaused = Math.max(0, Number(pausedSeconds) || 0);
  }

  setEncounter({
    enemyType = 'slime',
    enemyArchetype = null,
    enemySkin = null,
    enemyName = '街头涂鸦小恶魔',
    maxHp = 1,
    hp = maxHp,
    combo = 0,
    hasShield = false,
  }) {
    this.state.enemyType = enemyType;
    this.state.enemyArchetype = enemyArchetype || (enemyType === 'boss' ? 'boss' : 'normal');
    this.state.enemySkin = enemySkin || (enemyType === 'boss' ? 'boss_dj' : 'slime');
    this.state.enemyName = enemyName;
    this.state.maxHp = maxHp;
    this.state.hp = hp;
    this.state.hpTrail = hp;
    this.state.hpTrailHold = 0;
    this.state.enemyMode = enemyType === 'boss' ? 'charge' : 'idle';
    this.state.enemyModeTimer = 0;
    this.state.enemyHitFlash = 0;
    this.state.hitStopTimer = 0;
    this.state.enemyKnockX = 0;
    this.state.enemyLungeX = 0;
    this.state.enemySquashTime = 0;
    this.state.enemyVisible = true;

    this.state.bossActive = enemyType === 'boss';
    this.state.bossInflate = 0;
    this.state.bossPauseRemaining = 0;

    this.state.combo = combo;
    this.state.hasShield = hasShield;
    this.state.heroMode = 'idle';
    this.state.heroTimer = 0;
    this.state.heroRecoilX = 0;
    this.state.prismBeam.timer = 0;
    this.projectiles = [];
    this.shockwaves = [];
    this.lightningArcs = [];
  }

  setCombo(combo) {
    this.state.combo = combo;
  }

  setShield(hasShield) {
    this.state.hasShield = hasShield;
  }

  getHpState() {
    return {
      hp: this.state.hp,
      maxHp: this.state.maxHp,
      hpTrail: this.state.hpTrail,
    };
  }

  pauseBoss(seconds = 2.0) {
    this.state.enemyRhythmPaused = Math.max(this.state.enemyRhythmPaused, seconds);
    if (this.state.enemyType === 'boss' && this.state.hp > 0) {
      this.state.bossPauseRemaining = Math.max(this.state.bossPauseRemaining, seconds);
    }
    const ex = this.width * 0.76;
    const ey = this.height * 0.30;
    this._spawnFloatingText(ex, ey, `FREEZE +${seconds.toFixed(0)}s`, '#00E5FF', 16);
  }

  playShieldCast() {
    this.state.hasShield = true;
    this.state.shieldCastTimer = 0.72;
    const hx = this.width * 0.22;
    const hy = this.height * 0.50;
    this._spawnFloatingText(hx + 16, hy - 56, 'SHIELD UP! 护盾展开', '#00E5FF', 18);
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12;
      this.particles.push({
        kind: 'star',
        x: hx,
        y: hy,
        vx: Math.cos(ang) * 130,
        vy: Math.sin(ang) * 110 - 20,
        life: 0.42,
        maxLife: 0.42,
        size: 6.5,
        color: i % 2 === 0 ? '#00E5FF' : '#C6FF00',
        rot: ang,
      });
    }
  }

  playShieldBlock() {
    this.state.shieldBlockTimer = 0.55;
    const hx = this.width * 0.24;
    const hy = this.height * 0.46;
    this._spawnFloatingText(hx, hy - 18, 'BLOCKED! 护盾格挡', '#C6FF00', 19);
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14;
      this.particles.push({
        kind: 'star',
        x: hx,
        y: hy + 20,
        vx: Math.cos(ang) * 140,
        vy: Math.sin(ang) * 120 - 15,
        life: 0.38,
        maxLife: 0.38,
        size: 7.5,
        color: i % 2 === 0 ? '#00E5FF' : '#C6FF00',
        rot: ang,
      });
    }
  }

  playScanLock() {
    this.state.scanLockTimer = 0.70;
    const ex = this.width * 0.76;
    const ey = this.height * 0.32;
    this._spawnFloatingText(ex - 10, ey, 'SCAN LOCK! 弱点锁定', '#00E5FF', 18);
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10;
      this.particles.push({
        kind: 'dot',
        x: this.width * 0.76,
        y: this.height * 0.52,
        vx: Math.cos(ang) * 85,
        vy: Math.sin(ang) * 85 - 20,
        life: 0.36,
        maxLife: 0.36,
        size: 4.5,
        color: i % 2 === 0 ? '#00E5FF' : '#FF5E3A',
        rot: 0,
      });
    }
  }

  playBossPhaseBanner(phaseNum = 1, title = '狂暴加速') {
    this.state.phaseBanner = {
      timer: 1.1,
      maxTimer: 1.1,
      phaseNum,
      title,
    };
    this.state.shakeTime = 0.20;
    this.state.shakeMaxTime = 0.20;
    this.state.shakeAmp = 3.2;
  }

  playInterruptBurst() {
    this.state.interruptTimer = 0.85;
    const ex = this.width * 0.75;
    const ey = this.height * 0.44;
    this._spawnFloatingText(ex - 20, Math.max(76, ey - 56), 'INTERRUPT! 完美打断!', '#10B981', 22);
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      this.particles.push({
        kind: i % 2 === 0 ? 'star' : 'dot',
        x: ex,
        y: ey + 20,
        vx: Math.cos(ang) * 165,
        vy: Math.sin(ang) * 145 - 30,
        life: 0.48,
        maxLife: 0.48,
        size: 7,
        color: i % 2 === 0 ? '#10B981' : '#C6FF00',
        rot: ang,
      });
    }
  }

  playHeroHeal(amount = 15) {
    const hx = this.width * 0.22;
    const hy = this.height * 0.56;
    this._spawnFloatingText(hx + 8, Math.max(46, hy - 54), `+${amount} HP 狂热回血!`, '#22C55E', 19);
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        kind: i % 2 === 0 ? 'star' : 'dot',
        x: hx + (Math.random() - 0.5) * 44,
        y: hy + 24,
        vx: (Math.random() - 0.5) * 60,
        vy: -120 - Math.random() * 90,
        gravity: 40,
        life: 0.55 + Math.random() * 0.2,
        maxLife: 0.72,
        size: 6 + Math.random() * 3,
        color: i % 2 === 0 ? '#22C55E' : '#C6FF00',
        rot: Math.random() * Math.PI,
      });
    }
  }

  playWeaponDemo(weapon) {
    if (weapon) {
      this.setWeaponStyle(weapon);
    }
    this.resetArenaInk();
    this.setEncounter({
      enemyType: 'slime',
      enemyArchetype: 'normal',
      enemyName: '测试靶标',
      maxHp: 99,
      hp: 99,
      combo: 1,
      hasShield: false,
    });
    this.playHitSequence({
      combo: 1,
      newHp: 98,
      damageText: weapon?.fxTag || weapon?.name || 'DEMO',
      label: '实弹特效演示',
    });
  }

  playEnemyAttackPulse(opts = {}, onImpactDone) {
    return this.playEnemyAttackSequence(opts, onImpactDone);
  }

  /**
   * 真实可见的敌方攻击演出：前摇猛扑 -> 从右向左发射敌方弹幕 -> 命中护盾弹反或主角受击击退
   */
  playEnemyAttackSequence({ shielded = false, damage = 15, isBoss = false, enemySkin = null } = {}, onImpactDone) {
    this.state.enemyMode = isBoss || this.state.enemyType === 'boss' ? 'charge' : 'tease';
    this.state.enemyModeTimer = 0.55;
    this.state.enemyLungeX = -46;
    this.state.enemySquashTime = 0.28;

    const startX = this.width * 0.72;
    const startY = this.height * 0.52;
    const targetX = this.width * 0.24;
    const targetY = this.height * 0.54;
    const bossAttack = isBoss || this.state.enemyType === 'boss';
    const skin = enemySkin || this.state.enemySkin || 'slime';
    const isOcto = bossAttack && skin === 'boss_octo';
    const isDino = bossAttack && skin === 'boss_dino';

    this._spawnFloatingText(
      startX - 24,
      Math.max(44, startY - 46),
      isOcto ? '深海三连墨弹!' : isDino ? '积木烈焰陨石!' : bossAttack ? 'BOSS 声波来袭!' : '墨弹偷袭!',
      '#F43F5E',
      17
    );

    for (let i = 0; i < 8; i++) {
      const ang = Math.PI + (Math.random() - 0.5) * 1.1;
      const spd = 90 + Math.random() * 100;
      this.particles.push({
        kind: i % 2 === 0 ? 'star' : 'dot',
        x: startX,
        y: startY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.26,
        maxLife: 0.26,
        size: 5 + Math.random() * 4,
        color: isDino ? '#FF7A00' : i % 2 === 0 ? '#9333EA' : '#F43F5E',
        rot: Math.random() * Math.PI,
      });
    }

    const resolveHeroImpact = () => {
      if (shielded) {
        this.playShieldBlock();
      } else {
        this.state.heroRecoilX = -22;
        this.state.heroHurtFlash = 0.36;
        this.state.shakeTime = 0.22;
        this.state.shakeMaxTime = 0.22;
        this.state.shakeAmp = 4.2;
        this._spawnFloatingText(targetX, Math.max(44, targetY - 44), `-${damage} HP`, '#F43F5E', 22);
        this._spawnInkSplatter(0.24 + (Math.random() - 0.5) * 0.06, 0.88, isDino ? '#FF5E3A' : '#9333EA', 1.05);
        this.shockwaves.push({
          x: targetX,
          y: targetY,
          r: 10,
          maxR: isDino ? 86 : 68,
          life: 0.26,
          maxLife: 0.26,
          color: isDino ? '#FF5E3A' : '#F43F5E',
          lineWidth: 4.5,
          rings: isDino ? 2 : 1,
        });
        for (let i = 0; i < 14; i++) {
          const ang = (Math.PI * 2 * i) / 14;
          const spd = 80 + Math.random() * 130;
          this.particles.push({
            kind: i % 3 === 0 ? 'star' : 'dot',
            x: targetX,
            y: targetY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 35,
            life: 0.38,
            maxLife: 0.38,
            size: 5 + Math.random() * 4,
            color: isDino ? '#FFC312' : i % 2 === 0 ? '#F43F5E' : '#A855F7',
            rot: ang,
          });
        }
      }
      if (typeof onImpactDone === 'function') {
        onImpactDone();
      }
    };

    if (isOcto) {
      [0, 1, 2].forEach((idx) => {
        this.projectiles.push({
          kind: 'enemy_attack',
          style: 'enemy_bomb',
          startX: startX + idx * 6,
          startY: startY + (idx - 1) * 14,
          targetX,
          targetY: targetY + (idx - 1) * 10,
          x: startX,
          y: startY,
          elapsed: 0,
          delay: 0.02 + idx * 0.055,
          flightDuration: 0.26,
          arcHeight: 24 + idx * 14,
          color: idx === 1 ? '#0EA5E9' : '#9333EA',
          isRainbow: false,
          radius: idx === 1 ? 20 : 15,
          trail: [],
          bounced: false,
          onImpact: idx === 0 ? resolveHeroImpact : () => {},
        });
      });
      return;
    }

    if (isDino) {
      this.projectiles.push({
        kind: 'enemy_attack',
        style: 'lava_orb',
        startX,
        startY: startY - 12,
        targetX,
        targetY,
        x: startX,
        y: startY,
        elapsed: 0,
        delay: 0.03,
        flightDuration: 0.31,
        arcHeight: 72,
        color: '#FF5E3A',
        isRainbow: false,
        radius: 26,
        trail: [],
        bounced: false,
        onImpact: resolveHeroImpact,
      });
      return;
    }

    this.projectiles.push({
      kind: 'enemy_attack',
      style: bossAttack ? 'boss_wave' : 'enemy_bomb',
      startX,
      startY,
      targetX,
      targetY,
      x: startX,
      y: startY,
      elapsed: 0,
      delay: 0.03,
      flightDuration: 0.28,
      arcHeight: bossAttack ? 18 : 34,
      color: bossAttack ? '#F43F5E' : '#9333EA',
      isRainbow: false,
      radius: bossAttack ? 25 : 17,
      trail: [],
      bounced: false,
      onImpact: resolveHeroImpact,
    });

    if (bossAttack) {
      this.projectiles.push({
        kind: 'enemy_attack',
        style: 'enemy_bomb',
        startX: startX + 10,
        startY: startY + 14,
        targetX: targetX + 6,
        targetY: targetY + 10,
        x: startX + 10,
        y: startY + 14,
        elapsed: 0,
        delay: 0.08,
        flightDuration: 0.26,
        arcHeight: 42,
        color: '#A855F7',
        isRainbow: false,
        radius: 14,
        trail: [],
        bounced: false,
        onImpact: () => {},
      });
    }
  }

  _spawnInkSplatter(nx, ny, color, scale = 1) {
    const lobeCount = 6 + Math.floor(Math.random() * 3);
    const lobes = [];
    for (let i = 0; i < lobeCount; i++) {
      const ang = (Math.PI * 2 * i) / lobeCount + (Math.random() - 0.5) * 0.4;
      lobes.push({
        angle: ang,
        dist: 0.55 + Math.random() * 0.55,
        r: 0.32 + Math.random() * 0.28,
      });
    }
    const droplets = [];
    const dropCount = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < dropCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 1.15 + Math.random() * 0.75;
      droplets.push({
        dx: Math.cos(ang) * dist,
        dy: Math.sin(ang) * dist * 0.48,
        r: 0.1 + Math.random() * 0.14,
      });
    }
    this.inkSplatters.push({
      nx: Math.max(0.08, Math.min(0.92, nx)),
      ny: Math.max(0.66, Math.min(0.95, ny)),
      baseRadius: (26 + Math.random() * 18) * scale,
      color,
      lobes,
      droplets,
      age: 0,
    });
    if (this.inkSplatters.length > 40) {
      this.inkSplatters.shift();
    }
  }

  _pickWeaponColor(isRainbow) {
    if (isRainbow) {
      return RAINBOW_COLORS[Math.floor(Math.random() * RAINBOW_COLORS.length)];
    }
    const palette = this.state.weaponStyle?.colors;
    if (Array.isArray(palette) && palette.length > 0) {
      return palette[Math.floor(Math.random() * palette.length)];
    }
    return NEON_INK_COLORS[Math.floor(Math.random() * NEON_INK_COLORS.length)];
  }

  _spawnLightningBurst(cx, cy, color = '#00E5FF', count = 4) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.65;
      const len = 46 + Math.random() * 44;
      const pts = [{ x: cx, y: cy }];
      const steps = 4;
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const jitter = s < steps ? (Math.random() - 0.5) * 24 : 0;
        pts.push({
          x: cx + Math.cos(ang) * len * u + Math.cos(ang + Math.PI / 2) * jitter,
          y: cy + Math.sin(ang) * len * u + Math.sin(ang + Math.PI / 2) * jitter,
        });
      }
      this.lightningArcs.push({
        points: pts,
        life: 0.36,
        maxLife: 0.36,
        color,
      });
    }
  }

  _spawnCrossLightning(x1, y1, x2, y2, color = '#FACC15', count = 3) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 0; i < count; i++) {
      const pts = [{ x: x1, y: y1 }];
      const steps = 8;
      for (let s = 1; s < steps; s++) {
        const u = s / steps;
        const amp = (1 - Math.abs(u - 0.5) * 1.1) * 26;
        const offset = (Math.random() - 0.5) * 2 * amp;
        pts.push({
          x: x1 + dx * u + nx * offset,
          y: y1 + dy * u + ny * offset,
        });
      }
      pts.push({ x: x2, y: y2 });
      this.lightningArcs.push({
        points: pts,
        life: 0.38,
        maxLife: 0.38,
        color: i % 2 === 0 ? color : '#38BDF8',
      });
    }
  }

  /**
   * 发射彩墨命中演出（按 8 把水枪呈现差异化弹道/激光/连射/闪电/冰晶/星云特效）
   * 命中后强制触发 hit 受击帧 (0.34s) + 顿帧 + 白闪，并在 0.42s 后回调 onImpactDone
   */
  playHitSequence({ combo = 1, newHp = 0, isRainbowUlt = false, isInterrupt = false, label = '', damageText = '' }, onImpactDone) {
    if (isRainbowUlt) {
      this.playUltimateSequence(
        {
          combo,
          newHp,
          isInterrupt,
          damageLabel: damageText || 'RAINBOW BARRAGE!',
        },
        onImpactDone
      );
      return;
    }

    this.state.combo = combo;
    this.state.heroMode = 'shoot';
    this.state.heroTimer = 0;

    const muzzleX = this.width * 0.31;
    const muzzleY = this.height * 0.56;
    const targetX = this.width * 0.74;
    const targetY = this.height * 0.54;
    const sScale = this.height < 160 ? 0.76 : 1;

    const weaponId = this.state.weaponStyle?.id || 'classic';
    const isPrism = weaponId === 'prism_ult';
    const isTwin = weaponId === 'twin_cyan';
    const isFrost = weaponId === 'frost_lance';
    const isLava = weaponId === 'lava_cannon';
    const isGatling = weaponId === 'bubble_gatling';
    const isVolt = weaponId === 'volt_whip';
    const isGalaxy = weaponId === 'galaxy_nova';
    const isRainbow = isPrism || combo >= 3;
    const color = this._pickWeaponColor(isRainbow);

    this.state.heroRecoilX = isLava || isGalaxy ? -15 : isPrism || isVolt ? -12 : -9;
    this.state.muzzleFlash = isLava || isPrism || isVolt || isGalaxy ? 0.2 : 0.14;

    const starCount = isPrism || isGalaxy ? 12 : isLava || isFrost ? 10 : 7;
    for (let i = 0; i < starCount; i++) {
      const ang = -0.65 + (i / Math.max(1, starCount - 1)) * 1.3;
      const spd = (isLava || isFrost ? 115 : 85) + Math.random() * 95;
      this.particles.push({
        kind: 'star',
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.24,
        maxLife: 0.24,
        size: (isLava || isGalaxy ? 7.5 : 6) + Math.random() * 4,
        color: isPrism
          ? RAINBOW_COLORS[i % RAINBOW_COLORS.length]
          : isGalaxy
            ? (i % 2 === 0 ? '#A855F7' : '#FDE047')
            : isFrost
              ? (i % 2 === 0 ? '#E0F2FE' : '#38BDF8')
              : isVolt
                ? '#FACC15'
                : isLava
                  ? '#FFC312'
                  : isTwin
                    ? '#00E5FF'
                    : '#C6FF00',
        rot: Math.random() * Math.PI,
      });
    }

    const triggerImpact = () => {
      this._applyHitImpact({
        combo,
        newHp,
        isRainbowUlt: false,
        isInterrupt,
        weaponId,
        label,
        damageText,
        color,
        targetX,
        targetY,
      });
      if (typeof onImpactDone === 'function') {
        setTimeout(onImpactDone, 420);
      }
    };

    if (isPrism) {
      // 星光彩虹终极炮：瞬发全屏彩虹棱镜激光束 + 2 颗螺旋彩虹星芒彗星
      this.state.prismBeam = {
        timer: 0.42,
        maxTimer: 0.42,
        x1: muzzleX,
        y1: muzzleY,
        x2: targetX,
        y2: targetY,
      };
      [0, Math.PI].forEach((phase, idx) => {
        this.projectiles.push({
          kind: 'hit',
          style: 'prism_star',
          startX: muzzleX,
          startY: muzzleY,
          targetX: targetX + (idx === 0 ? -4 : 6),
          targetY: targetY + (idx === 0 ? -8 : 8),
          x: muzzleX,
          y: muzzleY,
          elapsed: 0,
          delay: idx * 0.03,
          flightDuration: 0.18,
          arcHeight: 14 * sScale,
          waveAmp: 18 * sScale,
          waveFreq: 2.6,
          wavePhase: phase,
          color: RAINBOW_COLORS[(idx * 2) % RAINBOW_COLORS.length],
          isRainbow: true,
          radius: Math.max(9, Math.round(15 * sScale)),
          trail: [],
          bounced: false,
          onImpact: idx === 0 ? triggerImpact : () => {
            this._spawnInkSplatter(0.76, 0.86, '#B44CFF', 1.15);
          },
        });
      });
      return;
    }

    if (isFrost) {
      // 极寒冰晶狙击枪：超高速笔直穿透冰晶长矢
      this.projectiles.push({
        kind: 'hit',
        style: 'frost_lance',
        startX: muzzleX,
        startY: muzzleY,
        targetX,
        targetY,
        x: muzzleX,
        y: muzzleY,
        elapsed: 0,
        delay: 0.03,
        flightDuration: 0.12,
        arcHeight: 4,
        color: '#38BDF8',
        isRainbow: false,
        radius: Math.max(10, Math.round(16 * sScale)),
        trail: [],
        bounced: false,
        onImpact: triggerImpact,
      });
      return;
    }

    if (isGatling) {
      // 泡泡加特林连射枪：4 连发五彩泡泡齐射
      const gatColors = ['#EC4899', '#00E5FF', '#FDE047', '#C6FF00'];
      const gatY = [-14, 10, -8, 4];
      const gatArcs = [22, 46, 30, 38];
      for (let i = 0; i < 4; i++) {
        const isLast = i === 3;
        this.projectiles.push({
          kind: 'hit',
          style: 'classic',
          startX: muzzleX,
          startY: muzzleY + (i - 1.5) * 4,
          targetX: targetX + (i - 1.5) * 6,
          targetY: targetY + gatY[i],
          x: muzzleX,
          y: muzzleY,
          elapsed: 0,
          delay: i * 0.045,
          flightDuration: 0.16,
          arcHeight: gatArcs[i] * sScale,
          color: gatColors[i],
          isRainbow: false,
          radius: Math.max(9, Math.round((isLast ? 16 : 12) * sScale)),
          trail: [],
          bounced: false,
          onImpact: isLast ? triggerImpact : () => {
            this.state.enemyHitFlash = 0.1;
            this.state.enemyKnockX = 12;
            this._spawnInkSplatter(0.72 + (Math.random() - 0.5) * 0.1, 0.86, gatColors[i], 0.85);
          },
        });
      }
      return;
    }

    if (isVolt) {
      // 雷霆磁暴电浆炮：瞬发跨场高压锯齿闪电 + 极速电浆球
      this._spawnCrossLightning(muzzleX, muzzleY, targetX, targetY, '#FACC15', 3);
      this.projectiles.push({
        kind: 'hit',
        style: 'twin_bolt',
        startX: muzzleX,
        startY: muzzleY,
        targetX,
        targetY,
        x: muzzleX,
        y: muzzleY,
        elapsed: 0,
        delay: 0.02,
        flightDuration: 0.14,
        arcHeight: 10 * sScale,
        waveAmp: 12 * sScale,
        waveFreq: 4.0,
        wavePhase: 0,
        color: '#FACC15',
        isRainbow: false,
        radius: Math.max(10, Math.round(15 * sScale)),
        trail: [],
        bounced: false,
        onImpact: triggerImpact,
      });
      return;
    }

    if (isGalaxy) {
      // 星云黑洞引力炮：深空紫金旋涡引力弹
      this.projectiles.push({
        kind: 'hit',
        style: 'galaxy_orb',
        startX: muzzleX,
        startY: muzzleY,
        targetX,
        targetY,
        x: muzzleX,
        y: muzzleY,
        elapsed: 0,
        delay: 0.05,
        flightDuration: 0.22,
        arcHeight: 44 * sScale,
        color: '#7C3AED',
        isRainbow: false,
        radius: Math.max(14, Math.round(22 * sScale)),
        trail: [],
        bounced: false,
        onImpact: triggerImpact,
      });
      return;
    }

    if (isTwin) {
      // 极光电青双管炮：2 发相位差 π 的双螺旋电弧弹
      [0, Math.PI].forEach((phase, idx) => {
        this.projectiles.push({
          kind: 'hit',
          style: 'twin_bolt',
          startX: muzzleX,
          startY: muzzleY + (idx === 0 ? -6 : 6),
          targetX: targetX + (idx === 0 ? 0 : 8),
          targetY: targetY + (idx === 0 ? -6 : 6),
          x: muzzleX,
          y: muzzleY,
          elapsed: 0,
          delay: 0.04 + idx * 0.03,
          flightDuration: 0.19,
          arcHeight: 16 * sScale,
          waveAmp: 22 * sScale,
          waveFreq: 3.2,
          wavePhase: phase,
          color: idx === 0 ? '#00E5FF' : '#38BDF8',
          isRainbow: false,
          radius: Math.max(8, Math.round(12 * sScale)),
          trail: [],
          bounced: false,
          onImpact: idx === 0 ? triggerImpact : () => {
            this._spawnInkSplatter(0.72 + (Math.random() - 0.5) * 0.08, 0.85, '#38BDF8', 0.85);
          },
        });
      });
      return;
    }

    if (isLava) {
      // 霓虹烈焰加农炮：超大三层熔岩炮弹 + 上升余烬火星
      this.projectiles.push({
        kind: 'hit',
        style: 'lava_orb',
        startX: muzzleX,
        startY: muzzleY,
        targetX,
        targetY,
        x: muzzleX,
        y: muzzleY,
        elapsed: 0,
        delay: 0.06,
        flightDuration: 0.23,
        arcHeight: 62 * sScale,
        color: '#FF5E3A',
        isRainbow: false,
        radius: Math.max(14, Math.round(23 * sScale)),
        trail: [],
        bounced: false,
        onImpact: triggerImpact,
      });
      return;
    }

    // classic：经典青橙彩墨爆球
    this.projectiles.push({
      kind: 'hit',
      style: 'classic',
      startX: muzzleX,
      startY: muzzleY,
      targetX,
      targetY,
      x: muzzleX,
      y: muzzleY,
      elapsed: 0,
      delay: 0.07,
      flightDuration: 0.19,
      arcHeight: 38 * sScale,
      color,
      isRainbow,
      radius: Math.max(10, Math.round(15 * sScale)),
      trail: [],
      bounced: false,
      onImpact: triggerImpact,
    });
  }

  playUltimateSequence(
    { combo = 1, newHp = 0, isInterrupt = false, damageLabel = 'RAINBOW BARRAGE!' } = {},
    onImpactDone
  ) {
    this.state.combo = combo;
    this.state.heroMode = 'shoot';
    this.state.heroTimer = 0;
    this.state.heroRecoilX = -14;
    this.state.muzzleFlash = 0.22;
    this.state.ultBannerTimer = 1.05;
    this.state.rainbowBeamTimer = 0.72;

    const muzzleX = this.width * 0.31;
    const muzzleY = this.height * 0.56;
    const targetX = this.width * 0.74;
    const targetY = this.height * 0.53;

    for (let i = 0; i < 16; i++) {
      const ang = -0.8 + (i / 15) * 1.6;
      const spd = 110 + Math.random() * 140;
      this.particles.push({
        kind: 'star',
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.34,
        maxLife: 0.34,
        size: 7 + Math.random() * 5,
        color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
        rot: Math.random() * Math.PI,
      });
    }

    const arcPresets = [58, 28, 72, 16, 44];
    const yOffsets = [-18, 12, -28, 22, 0];

    for (let i = 0; i < 5; i++) {
      const pColor = RAINBOW_COLORS[i % RAINBOW_COLORS.length];
      const isLast = i === 4;
      const tx = targetX + (i - 2) * 8;
      const ty = targetY + yOffsets[i];

      this.projectiles.push({
        kind: 'hit',
        startX: muzzleX,
        startY: muzzleY + (i - 2) * 4,
        targetX: tx,
        targetY: ty,
        x: muzzleX,
        y: muzzleY,
        elapsed: 0,
        delay: i * 0.06,
        flightDuration: 0.21,
        arcHeight: arcPresets[i],
        color: pColor,
        isRainbow: true,
        radius: isLast ? 21 : 17,
        trail: [],
        bounced: false,
        onImpact: () => {
          if (i === 0) {
            this.state.enemyMode = 'hit';
            this.state.enemyModeTimer = 0.34;
            this.state.enemyHitFlash = 0.16;
            this.state.enemyKnockX = 16;
            this.state.enemySquashTime = 0.28;
          } else if (isLast) {
            this._applyHitImpact({
              combo,
              newHp,
              isRainbowUlt: true,
              isInterrupt,
              label: damageLabel,
              damageText: isInterrupt ? '-50 CRIT · 打断!' : '-50 RAINBOW CRIT!',
              color: '#B44CFF',
              targetX,
              targetY,
            });
            if (typeof onImpactDone === 'function') {
              setTimeout(onImpactDone, 420);
            }
          } else {
            this.state.enemyHitFlash = 0.12;
            this.state.enemyKnockX = 20;
            this._spawnInkSplatter(0.73 + (Math.random() - 0.5) * 0.1, 0.86, pColor, 1.15);
          }
        },
      });
    }
  }

  _applyHitImpact({
    combo,
    newHp,
    isRainbowUlt,
    isInterrupt = false,
    weaponId = null,
    label,
    damageText,
    color,
    targetX,
    targetY,
  }) {
    const activeWeaponId = weaponId || this.state.weaponStyle?.id || 'classic';
    const prevHp = this.state.hp;
    const nextHp = Math.max(0, newHp);
    if (nextHp < prevHp) {
      this.state.hpTrail = Math.max(this.state.hpTrail, prevHp);
      this.state.hp = nextHp;
      this.state.hpTrailHold = 0.14;
      this.state.hpTrailSpeed = (this.state.hpTrail - nextHp) / 0.55;
    }

    // 强制进入受击后仰帧 0.34s + 白光闪烁 + 打击顿帧
    this.state.enemyMode = 'hit';
    this.state.enemyModeTimer = 0.34;
    this.state.enemyHitFlash = 0.16;
    this.state.hitStopTimer = activeWeaponId === 'lava_cannon' && !isRainbowUlt ? 0.075 : 0.05;
    this.state.enemyKnockX = isRainbowUlt || activeWeaponId === 'lava_cannon' ? 24 : 18;
    this.state.enemySquashTime = 0.28;

    this.state.shakeTime = isRainbowUlt || activeWeaponId === 'lava_cannon' ? 0.25 : 0.18;
    this.state.shakeMaxTime = this.state.shakeTime;
    this.state.shakeAmp = isRainbowUlt ? 4.8 : activeWeaponId === 'lava_cannon' ? 4.8 : 3.0;

    this.state.heroMode = 'cheer';
    this.state.heroTimer = 0;

    if (this.state.enemyType === 'boss') {
      if (nextHp <= 0) {
        this.state.bossActive = false;
      } else {
        this.state.bossInflate = Math.max(0, this.state.bossInflate - 4);
      }
    }

    if (isInterrupt) {
      this.playInterruptBurst();
    }

    // 水枪专属命中爆发特效
    if (!isRainbowUlt) {
      if (activeWeaponId === 'twin_cyan') {
        this._spawnLightningBurst(targetX, targetY, '#00E5FF', 4);
      } else if (activeWeaponId === 'frost_lance') {
        this.shockwaves.push({
          x: targetX,
          y: targetY,
          r: 14,
          maxR: Math.min(108, this.height * 0.44),
          life: 0.34,
          maxLife: 0.34,
          color: '#38BDF8',
          lineWidth: 6,
          rings: 2,
        });
        for (let k = 0; k < 14; k++) {
          const ang = (Math.PI * 2 * k) / 14;
          const spd = 95 + Math.random() * 140;
          this.particles.push({
            kind: 'star',
            x: targetX,
            y: targetY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            life: 0.46,
            maxLife: 0.46,
            size: 7 + Math.random() * 4,
            color: k % 2 === 0 ? '#E0F2FE' : '#38BDF8',
            rot: ang,
          });
        }
      } else if (activeWeaponId === 'volt_whip') {
        this._spawnLightningBurst(targetX, targetY, '#FACC15', 6);
        this.shockwaves.push({
          x: targetX,
          y: targetY,
          r: 12,
          maxR: Math.min(115, this.height * 0.46),
          life: 0.32,
          maxLife: 0.32,
          color: '#FACC15',
          lineWidth: 6,
          rings: 2,
        });
      } else if (activeWeaponId === 'galaxy_nova') {
        this.shockwaves.push({
          x: targetX,
          y: targetY,
          r: 16,
          maxR: Math.min(138, this.height * 0.56),
          life: 0.46,
          maxLife: 0.46,
          color: '#7C3AED',
          lineWidth: 7,
          rings: 3,
        });
        for (let k = 0; k < 16; k++) {
          const ang = (Math.PI * 2 * k) / 16;
          const spd = 120 + Math.random() * 160;
          this.particles.push({
            kind: 'star',
            x: targetX,
            y: targetY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            life: 0.52,
            maxLife: 0.52,
            size: 7 + Math.random() * 5,
            color: k % 3 === 0 ? '#FDE047' : k % 2 === 0 ? '#F472B6' : '#7C3AED',
            rot: ang,
          });
        }
      } else if (activeWeaponId === 'lava_cannon') {
        this.shockwaves.push({
          x: targetX,
          y: targetY,
          r: 16,
          maxR: Math.min(120, this.height * 0.48),
          life: 0.38,
          maxLife: 0.38,
          color: '#FF5E3A',
          lineWidth: 7,
          rings: 2,
        });
      } else if (activeWeaponId === 'prism_ult') {
        this.shockwaves.push({
          x: targetX,
          y: targetY,
          r: 14,
          maxR: Math.min(130, this.height * 0.52),
          life: 0.42,
          maxLife: 0.42,
          color: '#B44CFF',
          lineWidth: 6,
          rings: 3,
          rainbow: true,
        });
      }
    }

    // Splatoon 彩墨涂地喷溅（敌方脚下 + 竞技场周边）
    const splatCount = isRainbowUlt ? 5 : activeWeaponId === 'prism_ult' || combo >= 3 ? 3 : 2;
    for (let i = 0; i < splatCount; i++) {
      const sColor =
        isRainbowUlt || combo >= 3
          ? RAINBOW_COLORS[(i + Math.floor(Math.random() * RAINBOW_COLORS.length)) % RAINBOW_COLORS.length]
          : i === 0
            ? color
            : this._pickWeaponColor(false);
      const nx = i === 0 ? 0.74 + (Math.random() - 0.5) * 0.08 : 0.42 + Math.random() * 0.44;
      const ny = i === 0 ? 0.87 + (Math.random() - 0.5) * 0.04 : 0.74 + Math.random() * 0.18;
      this._spawnInkSplatter(nx, ny, sColor, isRainbowUlt ? 1.4 : 1.0);
    }

    // 命中星爆 + 晕眩星星/汗滴粒子
    const burstCount = isRainbowUlt ? 40 : combo >= 3 ? 24 : 16;
    for (let i = 0; i < burstCount; i++) {
      const ang = (Math.PI * 2 * i) / burstCount + Math.random() * 0.25;
      const spd = (isRainbowUlt ? 135 : 100) + Math.random() * 200;
      const pColor =
        isRainbowUlt || combo >= 3
          ? RAINBOW_COLORS[i % RAINBOW_COLORS.length]
          : i % 2 === 0
            ? color
            : '#C6FF00';
      this.particles.push({
        kind: i % 3 === 0 ? 'star' : 'dot',
        x: targetX,
        y: targetY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 55,
        life: 0.46 + Math.random() * 0.24,
        maxLife: 0.62,
        size: (isRainbowUlt ? 7 : 6) + Math.random() * 6,
        color: pColor,
        rot: Math.random() * Math.PI,
      });
    }

    // 头顶晕眩星与汗滴飞溅
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      this.particles.push({
        kind: i < 2 ? 'star' : 'sweat',
        x: targetX + side * (18 + i * 7),
        y: targetY - 58,
        vx: side * (35 + Math.random() * 45),
        vy: -95 - Math.random() * 45,
        life: 0.45,
        maxLife: 0.45,
        size: i < 2 ? 8 : 6,
        color: i < 2 ? '#FFC312' : '#38BDF8',
        rot: Math.random() * Math.PI,
      });
    }

    const dmgLabel =
      damageText ||
      (isRainbowUlt ? '-50 CRIT!' : combo >= 3 ? `-35 CRIT x${combo}!` : combo === 2 ? '-28 COMBO!' : '-25');
    this._spawnFloatingText(
      targetX - 38,
      Math.max(88, targetY - 46),
      dmgLabel,
      isRainbowUlt ? '#B44CFF' : combo >= 3 ? '#C6FF00' : '#00E5FF',
      isRainbowUlt || combo >= 3 ? 24 : 20
    );

    if (label || combo >= 2) {
      const subText =
        label ||
        (isRainbowUlt
          ? 'RAINBOW BARRAGE!'
          : combo >= 3
            ? `FEVER x${combo}!`
            : 'SPLASH HIT!');
      this._spawnFloatingText(targetX - 42, Math.max(66, targetY - 76), subText, '#FF5E3A', 16);
    }
  }

  playBounceSequence({ shielded = false }) {
    this.state.heroMode = 'shoot';
    this.state.heroTimer = 0;
    this.state.heroRecoilX = -5;

    const muzzleX = this.width * 0.31;
    const muzzleY = this.height * 0.56;
    const targetX = this.width * 0.72;
    const targetY = this.height * 0.54;

    this.projectiles.push({
      kind: 'bounce',
      startX: muzzleX,
      startY: muzzleY,
      targetX,
      targetY,
      x: muzzleX,
      y: muzzleY,
      elapsed: 0,
      delay: 0.04,
      flightDuration: 0.18,
      bounceDuration: 0.22,
      arcHeight: 34,
      color: this._pickWeaponColor(false),
      isRainbow: false,
      radius: 11,
      trail: [],
      bounced: false,
      onBounceStart: () => {
        if (this.state.enemyType === 'slime') {
          this.state.enemyMode = 'tease';
          this.state.enemyModeTimer = 0.8;
        } else {
          this.state.enemyMode = 'charge';
        }
        this.state.enemySquashTime = 0.18;
        for (let i = 0; i < 7; i++) {
          const ang = -Math.PI + (i / 6) * Math.PI;
          this.particles.push({
            kind: 'dot',
            x: targetX,
            y: targetY,
            vx: Math.cos(ang) * 75,
            vy: Math.sin(ang) * 75 - 20,
            life: 0.32,
            maxLife: 0.32,
            size: 5,
            color: '#94A3B8',
            rot: 0,
          });
        }
        const msg = shielded ? 'SHIELD SAVED!' : 'DEFLECTED!';
        this._spawnFloatingText(targetX, targetY - 54, msg, shielded ? '#C6FF00' : '#FF5E3A', 17);
        if (shielded) {
          this.playShieldBlock();
        }
      },
    });
  }

  _spawnFloatingText(x, y, text, color = '#C6FF00', size = 20) {
    this.floatingTexts.push({
      x,
      y,
      vy: -52,
      text,
      color,
      size,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  update(dt) {
    const s = this.state;

    // 震屏即使在顿帧期间也按真实时间衰减
    if (s.shakeTime > 0) {
      s.shakeTime = Math.max(0, s.shakeTime - dt);
    }

    // 50ms 打击顿帧
    if (s.hitStopTimer > 0) {
      s.hitStopTimer = Math.max(0, s.hitStopTimer - dt);
      return;
    }

    this.elapsed += dt;

    s.heroTimer += dt;
    if (s.heroMode === 'shoot' && s.heroTimer > 0.28) {
      s.heroMode = 'idle';
      s.heroTimer = 0;
    } else if (s.heroMode === 'cheer' && s.heroTimer > 0.85) {
      s.heroMode = 'idle';
      s.heroTimer = 0;
    }
    s.heroRecoilX += (0 - s.heroRecoilX) * Math.min(1, dt * 14);
    s.muzzleFlash = Math.max(0, s.muzzleFlash - dt);
    s.heroHurtFlash = Math.max(0, s.heroHurtFlash - dt);
    s.enemyHitFlash = Math.max(0, s.enemyHitFlash - dt);

    s.shieldCastTimer = Math.max(0, s.shieldCastTimer - dt);
    s.shieldBlockTimer = Math.max(0, s.shieldBlockTimer - dt);
    s.scanLockTimer = Math.max(0, s.scanLockTimer - dt);
    s.ultBannerTimer = Math.max(0, s.ultBannerTimer - dt);
    s.rainbowBeamTimer = Math.max(0, s.rainbowBeamTimer - dt);
    s.interruptTimer = Math.max(0, s.interruptTimer - dt);
    if (s.prismBeam.timer > 0) {
      s.prismBeam.timer = Math.max(0, s.prismBeam.timer - dt);
    }
    if (s.heroHp > 0 && s.heroHp <= s.heroMaxHp * 0.3) {
      s.lowHpPulse += dt * 4.5;
    } else {
      s.lowHpPulse = 0;
    }
    if (s.phaseBanner.timer > 0) {
      s.phaseBanner.timer = Math.max(0, s.phaseBanner.timer - dt);
    }

    // 敌人受击后仰状态机：hit -> deflate (0.42s) -> charge / hit -> rainbow
    if (s.enemyModeTimer > 0) {
      s.enemyModeTimer -= dt;
      if (s.enemyModeTimer <= 0) {
        if (s.enemyMode === 'hit') {
          if (s.hp <= 0) {
            s.enemyMode = 'rainbow';
            s.enemyModeTimer = 1.0;
          } else {
            s.enemyMode = 'deflate';
            s.enemyModeTimer = 0.42;
          }
        } else if (s.enemyType === 'boss') {
          s.enemyMode = s.hp <= 0 ? 'rainbow' : 'charge';
        } else if (s.hp > 0) {
          s.enemyMode = 'idle';
        }
      }
    }

    s.enemyKnockX += (0 - s.enemyKnockX) * Math.min(1, dt * 12);
    s.enemyLungeX += (0 - s.enemyLungeX) * Math.min(1, dt * 10);
    s.enemySquashTime = Math.max(0, s.enemySquashTime - dt);

    // 白色延迟扣血拖影 hp_trail (停留 0.14s 后 0.55s 平滑追上)
    if (s.hpTrail > s.hp) {
      if (s.hpTrailHold > 0) {
        s.hpTrailHold -= dt;
      } else {
        const step = (s.hpTrailSpeed || s.maxHp / 0.55) * dt;
        s.hpTrail = Math.max(s.hp, s.hpTrail - step);
      }
      if (typeof this.callbacks.onHpTrailTick === 'function') {
        this.callbacks.onHpTrailTick(s.hp, s.hpTrail, s.maxHp);
      }
    }

    // 彩墨溅落弹跳动画计时
    for (const sp of this.inkSplatters) {
      sp.age = Math.min(1, sp.age + dt * 4.5);
    }

    // Boss 温柔充气打喷嚏机制
    if (s.bossActive && s.hp > 0) {
      if (s.bossPauseRemaining > 0) {
        s.bossPauseRemaining = Math.max(0, s.bossPauseRemaining - dt);
      } else {
        s.bossInflate += dt;
        if (s.bossInflate >= s.bossMaxInflate) {
          s.bossInflate = 0;
          s.enemySquashTime = 0.24;
          const bx = this.width * 0.76;
          const by = this.height * 0.45;
          this._spawnFloatingText(bx, by - 26, 'INK SNEEZE!', '#FF5E3A', 18);
          for (let i = 0; i < 10; i++) {
            this.particles.push({
              kind: 'dot',
              x: bx - 24,
              y: by,
              vx: -70 - Math.random() * 90,
              vy: -35 + Math.random() * 70,
              life: 0.4,
              maxLife: 0.4,
              size: 5 + Math.random() * 4,
              color: '#B44CFF',
              rot: 0,
            });
          }
          if (typeof this.callbacks.onBossSneeze === 'function') {
            this.callbacks.onBossSneeze();
          }
        }
      }
    }

    // 子弹抛物线 / 双螺旋 / 敌方反击弹幕飞行
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.elapsed += dt;
      if (p.elapsed < p.delay) continue;

      const tFlight = p.elapsed - p.delay;
      if (!p.bounced) {
        const u = Math.min(1, tFlight / p.flightDuration);
        const arc = Math.sin(u * Math.PI) * (p.arcHeight || 36);
        let px = p.startX + (p.targetX - p.startX) * u;
        let py = p.startY + (p.targetY - p.startY) * u - arc;

        if (p.waveAmp) {
          const dx = p.targetX - p.startX;
          const dy = p.targetY - p.startY;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / dist;
          const ny = dx / dist;
          const wave = Math.sin(u * Math.PI * (p.waveFreq || 3) + (p.wavePhase || 0)) * p.waveAmp * Math.sin(u * Math.PI);
          px += nx * wave;
          py += ny * wave;
        }

        p.x = px;
        p.y = py;

        if (p.style === 'lava_orb' && Math.random() < 0.85) {
          this.particles.push({
            kind: 'dot',
            x: p.x + (Math.random() - 0.5) * 10,
            y: p.y + (Math.random() - 0.5) * 10,
            vx: -35 + Math.random() * 50,
            vy: -70 - Math.random() * 60,
            gravity: -30,
            life: 0.25,
            maxLife: 0.25,
            size: 4 + Math.random() * 4,
            color: Math.random() < 0.5 ? '#FFC312' : '#FF5E3A',
            rot: 0,
          });
        }

        p.trail.unshift({
          x: p.x,
          y: p.y,
          color: p.isRainbow
            ? RAINBOW_COLORS[p.trail.length % RAINBOW_COLORS.length]
            : p.color,
        });
        if (p.trail.length > (p.isRainbow || p.style === 'lava_orb' ? 12 : 8)) p.trail.pop();

        if (u >= 1) {
          if (p.kind === 'hit' || p.kind === 'enemy_attack') {
            if (p.onImpact) p.onImpact();
            this.projectiles.splice(i, 1);
          } else {
            p.bounced = true;
            p.bounceStartTime = p.elapsed;
            if (p.onBounceStart) p.onBounceStart();
          }
        }
      } else {
        const bu = Math.min(1, (p.elapsed - p.bounceStartTime) / p.bounceDuration);
        p.x = p.targetX - bu * 95;
        p.y = p.targetY - Math.sin(bu * Math.PI) * 48 + bu * 36;
        if (bu >= 1) {
          this.projectiles.splice(i, 1);
        }
      }
    }

    // 冲击波环更新
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - sw.life / sw.maxLife;
      sw.r = 12 + (sw.maxR - 12) * Math.sin((prog * Math.PI) / 2);
    }

    // 闪电链更新
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      const arc = this.lightningArcs[i];
      arc.life -= dt;
      if (arc.life <= 0) {
        this.lightningArcs.splice(i, 1);
      }
    }

    // 粒子更新
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += (pt.gravity !== undefined ? pt.gravity : 260) * dt;
      pt.rot += dt * 4.5;
    }

    // 飘字更新
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
      ft.vy *= 0.94;
    }
  }

  render() {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = this.width;
    const h = this.height;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    if (this.state.shakeTime > 0) {
      const denom = Math.max(0.05, this.state.shakeMaxTime || 0.16);
      const k = this.state.shakeTime / denom;
      const amp = this.state.shakeAmp * k * k;
      const dx = Math.sin(this.elapsed * 42) * amp;
      const dy = Math.sin(this.elapsed * 53 + 1.1) * amp * 0.72;
      ctx.translate(dx, dy);
    }

    this._drawBackground(ctx, w, h);
    this._drawInkSplatters(ctx, w, h);

    if (this.state.ultBannerTimer > 0) {
      this._drawSpeedLines(ctx, w, h);
    }

    if (this.state.combo >= 3) {
      this._drawRainbowBorderConfetti(ctx, w, h);
    }

    if (this.state.rainbowBeamTimer > 0) {
      this._drawRainbowBeam(ctx, w, h);
    }

    if (this.state.prismBeam.timer > 0) {
      this._drawPrismBeam(ctx);
    }

    const groundY = h * 0.90;
    const heroX = w * 0.22 + this.state.heroRecoilX;
    this._drawHero(ctx, heroX, groundY, h);
    this._drawShieldHex(ctx, heroX, groundY, h);

    const enemyHitJitter =
      this.state.enemyHitFlash > 0
        ? Math.sin(this.elapsed * 85) * 6
        : this.state.enemyMode === 'hit'
          ? Math.sin(this.elapsed * 60) * 3
          : 0;
    const enemyX = w * 0.77 + this.state.enemyKnockX + this.state.enemyLungeX + enemyHitJitter;
    if (this.state.enemyVisible) {
      this._drawEnemy(ctx, enemyX, groundY, h);
    }

    if (this.state.scanLockTimer > 0) {
      this._drawScanLock(ctx, w, h, enemyX, groundY);
    }

    if (this.state.interruptTimer > 0) {
      this._drawInterruptBurst(ctx, enemyX, groundY - h * 0.34);
    }

    this._drawProjectiles(ctx);
    this._drawShockwaves(ctx);
    this._drawLightningArcs(ctx);
    this._drawParticles(ctx);
    this._drawFloatingTexts(ctx);

    if (this.state.lowHpPulse > 0) {
      this._drawLowHpVignette(ctx, w, h);
    }

    if (this.state.ultBannerTimer > 0) {
      this._drawUltBanner(ctx, w, h);
    }
    if (this.state.phaseBanner.timer > 0) {
      this._drawPhaseBanner(ctx, w, h);
    }

    ctx.restore();
  }

  _drawBackground(ctx, w, h) {
    const bg = this.assets.bg;
    if (bg && bg.ready && bg.img) {
      const iw = bg.img.naturalWidth;
      const ih = bg.img.naturalHeight;
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;
      ctx.drawImage(bg.img, dx, dy, dw, dh);

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(15, 23, 42, 0.16)');
      grad.addColorStop(0.35, 'rgba(15, 23, 42, 0.0)');
      grad.addColorStop(0.75, 'rgba(15, 23, 42, 0.0)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.14)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#121826');
      grad.addColorStop(0.62, '#1B2740');
      grad.addColorStop(0.64, '#151E30');
      grad.addColorStop(1, '#0E1420');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      const beamL = ctx.createLinearGradient(w * 0.22, 0, w * 0.22, h);
      beamL.addColorStop(0, 'rgba(0, 229, 255, 0.16)');
      beamL.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = beamL;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, 0);
      ctx.lineTo(w * 0.30, 0);
      ctx.lineTo(w * 0.42, h);
      ctx.lineTo(w * 0.04, h);
      ctx.closePath();
      ctx.fill();

      const beamR = ctx.createLinearGradient(w * 0.76, 0, w * 0.76, h);
      beamR.addColorStop(0, 'rgba(255, 94, 58, 0.16)');
      beamR.addColorStop(1, 'rgba(255, 94, 58, 0)');
      ctx.fillStyle = beamR;
      ctx.beginPath();
      ctx.moveTo(w * 0.68, 0);
      ctx.lineTo(w * 0.84, 0);
      ctx.lineTo(w * 0.96, h);
      ctx.lineTo(w * 0.56, h);
      ctx.closePath();
      ctx.fill();

      const horizonY = h * 0.64;
      ctx.strokeStyle = 'rgba(44, 61, 94, 0.75)';
      ctx.lineWidth = 1.2;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * (w * 0.08), horizonY);
        ctx.lineTo(w * 0.5 + i * (w * 0.18), h);
        ctx.stroke();
      }
      for (let r = 1; r <= 4; r++) {
        const y = horizonY + ((h - horizonY) * (r * r)) / 16;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawInkSplatters(ctx, w, h) {
    if (this.inkSplatters.length === 0) return;
    ctx.save();
    for (const sp of this.inkSplatters) {
      const pop = sp.age < 1 ? 0.4 + 0.6 * Math.sin((sp.age * Math.PI) / 2) : 1;
      const cx = sp.nx * w;
      const cy = sp.ny * h;
      const r = sp.baseRadius * pop;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1.35, 0.46);
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = sp.color;

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();

      for (const lobe of sp.lobes) {
        const lx = Math.cos(lobe.angle) * r * lobe.dist;
        const ly = Math.sin(lobe.angle) * r * lobe.dist;
        ctx.beginPath();
        ctx.arc(lx, ly, r * lobe.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const dr of sp.droplets) {
        ctx.beginPath();
        ctx.arc(dr.dx * r, dr.dy * r * 1.8, r * dr.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -r * 0.2, r * 0.24, r * 0.12, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  _drawSpeedLines(ctx, w, h) {
    const u = Math.min(1, this.state.ultBannerTimer / 1.05);
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.5;
    const lineCount = 34;
    for (let i = 0; i < lineCount; i++) {
      const ang = (Math.PI * 2 * i) / lineCount + this.elapsed * 2.2;
      const innerR = Math.min(w, h) * (0.34 + (i % 3) * 0.05);
      const outerR = Math.max(w, h) * 0.85;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.68)' : 'rgba(0,229,255,0.62)';
      ctx.lineWidth = (2 + (i % 3) * 1.6) * u;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
      ctx.lineTo(cx + Math.cos(ang) * outerR, cy + Math.sin(ang) * outerR);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawRainbowBeam(ctx, w, h) {
    const t = Math.min(1, this.state.rainbowBeamTimer / 0.72);
    const x1 = w * 0.30;
    const y1 = h * 0.55;
    const x2 = w * 0.76;
    const y2 = h * 0.52;

    ctx.save();
    ctx.globalAlpha = 0.48 * t;
    const bandWidth = 42 * (0.5 + 0.5 * t);
    const grad = ctx.createLinearGradient(x1, y1 - bandWidth, x1, y1 + bandWidth);
    grad.addColorStop(0, '#00E5FF');
    grad.addColorStop(0.25, '#C6FF00');
    grad.addColorStop(0.5, '#FFC312');
    grad.addColorStop(0.75, '#FF5E3A');
    grad.addColorStop(1, '#B44CFF');

    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.lineWidth = bandWidth;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.globalAlpha = 0.55 * t;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = bandWidth * 0.28;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  _drawUltBanner(ctx, w, h) {
    const t = this.state.ultBannerTimer;
    const alpha = t < 0.25 ? t / 0.25 : t > 0.9 ? (1.05 - t) / 0.15 : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const bw = Math.min(440, w * 0.72);
    const bh = 40;
    const bx = (w - bw) / 2;
    const by = 46;

    const grad = ctx.createLinearGradient(bx, by, bx + bw, by);
    grad.addColorStop(0, '#00E5FF');
    grad.addColorStop(0.35, '#C6FF00');
    grad.addColorStop(0.7, '#FF5E3A');
    grad.addColorStop(1, '#B44CFF');

    drawRoundedRectPath(ctx, bx, by, bw, bh, 12);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = grad;
    ctx.stroke();

    ctx.font = '900 17px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('RAINBOW BARRAGE · 彩虹齐射!', w / 2, by + bh / 2);
    ctx.restore();
  }

  _drawPhaseBanner(ctx, w, h) {
    const pb = this.state.phaseBanner;
    const u = pb.timer / Math.max(0.1, pb.maxTimer);
    const alpha = u < 0.25 ? u / 0.25 : u > 0.85 ? (1 - u) / 0.15 : 1;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const bw = Math.min(420, w * 0.76);
    const bh = 54;
    const bx = (w - bw) / 2;
    const by = h * 0.34 - bh / 2;

    drawRoundedRectPath(ctx, bx, by, bw, bh, 14);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = pb.phaseNum >= 3 ? '#F43F5E' : '#F59E0B';
    ctx.stroke();

    ctx.font = '900 18px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pb.phaseNum >= 3 ? '#FDA4AF' : '#FDE047';
    ctx.fillText(`PHASE ${pb.phaseNum} · ${pb.title}`, w / 2, by + bh / 2);
    ctx.restore();
  }

  _drawRainbowBorderConfetti(ctx, w, h) {
    ctx.save();
    drawRoundedRectPath(ctx, 3, 3, w - 6, h - 6, 8);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#00E5FF');
    grad.addColorStop(0.3, '#C6FF00');
    grad.addColorStop(0.65, '#FF5E3A');
    grad.addColorStop(1, '#B44CFF');
    ctx.lineWidth = 4;
    ctx.strokeStyle = grad;
    ctx.stroke();

    for (const c of this.confetti) {
      const cy = ((c.y + this.elapsed * c.speed) % 1) * h;
      const cx = c.x * w + Math.sin(this.elapsed * 3.4 + c.phase) * 10;
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(cx, cy, c.size, c.size * 0.65);
    }
    ctx.restore();
  }

  _pickHeroSprite() {
    const h = this.assets.hero;
    if (this.state.heroMode === 'shoot') {
      const t = this.state.heroTimer;
      if (t < 0.08) return h.shoot2 || h.shoot1;
      if (t < 0.22) return h.shoot3 || h.shoot2;
      return h.shoot1;
    }
    if (this.state.heroMode === 'cheer') {
      return h.cheer1 || h.idle1;
    }
    // 锁定干净站姿 + 呼吸缩放，绝不混入 idle2 充能帧
    return h.idle1;
  }

  _drawHero(ctx, x, groundY, stageH) {
    const sprite = this._pickHeroSprite();
    const rawH = stageH < 160 ? stageH * 0.78 : Math.max(105, stageH * 0.72);
    const targetH = Math.min(rawH, this.width * 0.36);
    const breathPhase = Math.sin(this.elapsed * 2.8);
    const scaleY = this.state.heroMode === 'idle' ? 1 + breathPhase * 0.022 : 1;
    const scaleX = this.state.heroMode === 'idle' ? 1 - breathPhase * 0.014 : 1;
    const footPad = targetH * 0.055;

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, groundY, targetH * 0.28, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sprite && sprite.ready && sprite.img) {
      const ratio = sprite.img.naturalWidth / Math.max(1, sprite.img.naturalHeight);
      const drawH = targetH;
      const drawW = drawH * ratio;
      if (this.state.heroHurtFlash > 0) {
        ctx.globalAlpha = 0.72 + Math.sin(this.elapsed * 45) * 0.28;
      }
      ctx.save();
      ctx.translate(x, groundY + footPad);
      ctx.scale(scaleX, scaleY);
      ctx.drawImage(sprite.img, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
      ctx.globalAlpha = 1;
    } else {
      const r = targetH * 0.32;
      const cy = groundY - r * 1.15;
      ctx.fillStyle = '#00E5FF';
      ctx.strokeStyle = '#121826';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F3F6FC';
      ctx.beginPath();
      ctx.arc(x + r * 0.1, cy - r * 0.12, r * 0.24, 0, Math.PI * 2);
      ctx.arc(x + r * 0.45, cy - r * 0.12, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C6FF00';
      drawRoundedRectPath(ctx, x + r * 0.35, cy + r * 0.1, r * 0.85, r * 0.32, 6);
      ctx.fill();
      ctx.stroke();
    }

    if (this.state.muzzleFlash > 0) {
      const mx = this.width * 0.31;
      const my = this.height * 0.56;
      const sr = 22 * (this.state.muzzleFlash / 0.14);
      drawStar(ctx, mx, my, sr, this.elapsed * 9, '#C6FF00');
    }
    ctx.restore();
  }

  _drawShieldHex(ctx, heroX, groundY, stageH) {
    const rawH = stageH < 160 ? stageH * 0.78 : Math.max(105, stageH * 0.72);
    const targetH = Math.min(rawH, this.width * 0.36);
    const cy = groundY - targetH * 0.46;
    const baseR = targetH * 0.56;

    if (this.state.hasShield) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2.6;
      drawHexagon(ctx, heroX, cy, baseR, this.elapsed * 0.8);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(198, 255, 0, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      drawHexagon(ctx, heroX, cy, baseR * 0.86, -this.elapsed * 1.1);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (this.state.shieldCastTimer > 0) {
      const u = 1 - this.state.shieldCastTimer / 0.72;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - u);
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 4 * (1 - u * 0.5);
      ctx.beginPath();
      ctx.arc(heroX, cy, baseR * (0.6 + u * 0.9), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.state.shieldBlockTimer > 0) {
      const u = 1 - this.state.shieldBlockTimer / 0.55;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - u);
      ctx.strokeStyle = '#C6FF00';
      ctx.lineWidth = 5 * (1 - u * 0.4);
      drawHexagon(ctx, heroX, cy, baseR * (1.0 + u * 0.55), this.elapsed * 2.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawScanLock(ctx, w, h, enemyX, groundY) {
    const t = this.state.scanLockTimer / 0.70;
    const muzzleX = w * 0.31;
    const muzzleY = h * 0.56;
    const targetY = groundY - h * 0.34;

    ctx.save();
    // 高速青色激光扫描束
    ctx.globalAlpha = Math.min(1, t * 1.4);
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(muzzleX, muzzleY);
    ctx.lineTo(enemyX, targetY);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(muzzleX, muzzleY);
    ctx.lineTo(enemyX, targetY);
    ctx.stroke();

    // 敌方身上旋转收缩的红/青战术十字准星与雷达环
    const radius = 26 + t * 34;
    const rot = (1 - t) * Math.PI * 2.2;

    ctx.translate(enemyX, targetY);
    ctx.rotate(rot);

    ctx.strokeStyle = '#FF5E3A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const tick = radius * 1.25;
    ctx.strokeStyle = '#FF5E3A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-tick, 0);
    ctx.lineTo(-radius * 0.35, 0);
    ctx.moveTo(radius * 0.35, 0);
    ctx.lineTo(tick, 0);
    ctx.moveTo(0, -tick);
    ctx.lineTo(0, -radius * 0.35);
    ctx.moveTo(0, radius * 0.35);
    ctx.lineTo(0, tick);
    ctx.stroke();

    ctx.restore();
  }

  _drawInterruptBurst(ctx, ex, ey) {
    const u = 1 - this.state.interruptTimer / 0.85;
    ctx.save();
    for (let i = 0; i < 2; i++) {
      const localU = Math.max(0, Math.min(1, u * 1.2 - i * 0.22));
      ctx.globalAlpha = Math.max(0, 1 - localU);
      ctx.strokeStyle = i === 0 ? '#10B981' : '#C6FF00';
      ctx.lineWidth = 5 * (1 - localU * 0.5);
      ctx.beginPath();
      ctx.arc(ex, ey, 24 + localU * 96, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _pickEnemySprite() {
    const skin = this.state.enemySkin;
    if (this.state.enemyType === 'boss') {
      const b = this.assets.bosses?.[skin] || this.assets.boss;
      return b[this.state.enemyMode] || b.charge;
    }
    const sl = this.assets.enemies?.[skin] || this.assets.slime;
    return sl[this.state.enemyMode] || sl.idle;
  }

  _drawEnemy(ctx, x, groundY, stageH) {
    const isBoss = this.state.enemyType === 'boss';
    const arch = this.state.enemyArchetype || (isBoss ? 'boss' : 'normal');
    const isElite = arch === 'elite';
    const isRaider = arch === 'raider';
    const rawBaseH = stageH < 160
      ? stageH * (isBoss ? 0.80 : 0.74)
      : Math.max(100, stageH * (isBoss ? 0.78 : 0.68));
    const clampedBaseH = Math.min(rawBaseH, this.width * (isBoss ? 0.40 : 0.36));
    const baseH = isElite ? clampedBaseH * 1.08 : clampedBaseH;
    const inflateScale = isBoss && this.state.hp > 0 ? 1 + (this.state.bossInflate / this.state.bossMaxInflate) * 0.11 : 1;

    const isRedZone =
      this.state.hp > 0 &&
      this.state.enemyRhythm > 0 &&
      this.state.enemyRhythm < (this.state.enemyRhythmMax || 6.5) * 0.35 &&
      this.state.enemyRhythmPaused <= 0;

    let scaleX = 1;
    let scaleY = 1;
    if (this.state.enemySquashTime > 0) {
      const u = 1 - this.state.enemySquashTime / 0.28;
      if (u < 0.45) {
        const k = Math.sin((u / 0.45) * Math.PI);
        scaleX = 1 + 0.16 * k;
        scaleY = 1 - 0.16 * k;
      } else {
        const k = Math.sin(((u - 0.45) / 0.55) * Math.PI);
        scaleX = 1 - 0.08 * k;
        scaleY = 1 + 0.12 * k;
      }
    } else {
      const bob = Math.sin(this.elapsed * (isRedZone ? 9.5 : 3.2) + 1.2) * (isRedZone ? 0.032 : 0.022);
      scaleX = 1 - bob * 0.7;
      scaleY = 1 + bob;
    }

    const drawX = isRedZone ? x + Math.sin(this.elapsed * 48) * 2.5 : x;
    const drawH = baseH * inflateScale;
    const footPad = drawH * 0.055;
    const sprite = this._pickEnemySprite();

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.beginPath();
    ctx.ellipse(drawX, groundY, baseH * 0.32 * scaleX, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // 精英双盾金色六边形光环
    if (isElite && this.state.hp > 0) {
      ctx.save();
      const auraY = groundY - drawH * 0.48;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
      ctx.lineWidth = 3;
      drawHexagon(ctx, drawX, auraY, drawH * 0.50, this.elapsed * 0.9);
      ctx.stroke();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 2;
      drawHexagon(ctx, drawX, auraY, drawH * 0.42, -this.elapsed * 1.2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 疾风突袭残影线
    if (isRaider && this.state.hp > 0) {
      ctx.save();
      const cy = groundY - drawH * 0.52;
      for (let i = 0; i < 3; i++) {
        const sy = cy + (i - 1) * 20;
        const offset = ((this.elapsed * 120 + i * 25) % 44);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(168, 85, 247, 0.75)' : 'rgba(0, 229, 255, 0.75)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(drawX + drawH * 0.18 + offset * 0.4, sy);
        ctx.lineTo(drawX + drawH * 0.48 + offset * 0.5, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    const tiltRad = this.state.enemyMode === 'hit' ? 0.12 : isRaider ? -0.07 : 0;

    if (sprite && sprite.ready && sprite.img) {
      const ratio = sprite.img.naturalWidth / Math.max(1, sprite.img.naturalHeight);
      const drawW = drawH * ratio;
      ctx.save();
      ctx.translate(drawX, groundY + footPad);
      ctx.rotate(tiltRad);
      ctx.scale(scaleX, scaleY);
      ctx.drawImage(sprite.img, -drawW / 2, -drawH, drawW, drawH);

      // source-atop 白光闪烁叠加（仅作用于敌人精灵轮廓）
      if (this.state.enemyHitFlash > 0 && this._flashCanvas && this._flashCtx) {
        const fw = Math.max(2, Math.ceil(drawW));
        const fh = Math.max(2, Math.ceil(drawH));
        if (this._flashCanvas.width !== fw || this._flashCanvas.height !== fh) {
          this._flashCanvas.width = fw;
          this._flashCanvas.height = fh;
        }
        const fctx = this._flashCtx;
        fctx.clearRect(0, 0, fw, fh);
        fctx.globalCompositeOperation = 'source-over';
        fctx.drawImage(sprite.img, 0, 0, fw, fh);
        fctx.globalCompositeOperation = 'source-atop';
        const flashAlpha = Math.min(0.88, (this.state.enemyHitFlash / 0.16) * 0.85);
        fctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
        fctx.fillRect(0, 0, fw, fh);
        ctx.drawImage(this._flashCanvas, -drawW / 2, -drawH, drawW, drawH);
      }

      ctx.restore();
    } else {
      const r = drawH * 0.38;
      const cy = groundY - r;
      const isRainbow = this.state.enemyMode === 'rainbow';
      const isHit = this.state.enemyMode === 'hit';
      ctx.fillStyle =
        this.state.enemyHitFlash > 0
          ? '#FFFFFF'
          : isHit
            ? '#FB7185'
            : isRainbow
              ? '#B44CFF'
              : isBoss
                ? '#2C1D42'
                : '#242B3D';
      ctx.strokeStyle = isBoss ? '#FF5E3A' : '#00E5FF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(drawX, cy, r * scaleX * 1.1, r * 0.95, tiltRad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F3F6FC';
      ctx.beginPath();
      ctx.arc(drawX - r * 0.28, cy - r * 0.1, r * 0.18, 0, Math.PI * 2);
      ctx.arc(drawX + r * 0.25, cy - r * 0.1, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF5E3A';
      ctx.beginPath();
      ctx.arc(drawX - r * 0.28, cy - r * 0.1, r * 0.08, 0, Math.PI * 2);
      ctx.arc(drawX + r * 0.25, cy - r * 0.1, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    // 红区蓄力预警：敌人身前脉冲暗红能量球 + 头顶高对比感叹号警告
    if (isRedZone && stageH >= 150) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 16);
      const orbX = drawX - drawH * 0.34;
      const orbY = groundY - drawH * 0.46;
      const orbR = 11 + pulse * 6;
      ctx.save();
      ctx.fillStyle = `rgba(244, 63, 94, ${0.32 + pulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR * 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F43F5E';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 头顶警告三角 !
      const warnX = drawX;
      const warnY = Math.max(26, groundY - drawH - 10 + pulse * 3);
      ctx.fillStyle = '#F43F5E';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(warnX, warnY - 14);
      ctx.lineTo(warnX + 14, warnY + 10);
      ctx.lineTo(warnX - 14, warnY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 13px "PingFang SC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', warnX, warnY + 2);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawPrismBeam(ctx) {
    const pb = this.state.prismBeam;
    if (!pb || pb.timer <= 0) return;
    const t = Math.min(1, pb.timer / Math.max(0.05, pb.maxTimer));
    const { x1, y1, x2, y2 } = pb;

    ctx.save();
    const outerW = 28 * (0.45 + 0.55 * t);
    const grad = ctx.createLinearGradient(x1, y1 - outerW, x2, y2 + outerW);
    grad.addColorStop(0, '#00E5FF');
    grad.addColorStop(0.28, '#C6FF00');
    grad.addColorStop(0.55, '#FFC312');
    grad.addColorStop(0.8, '#FF5E3A');
    grad.addColorStop(1, '#B44CFF');

    ctx.globalAlpha = 0.72 * t;
    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.lineWidth = outerW;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.globalAlpha = 0.92 * t;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(4, outerW * 0.34);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    for (let i = 1; i <= 5; i++) {
      const u = i / 6;
      const sx = x1 + (x2 - x1) * u;
      const sy = y1 + (y2 - y1) * u + Math.sin(this.elapsed * 20 + i) * 6;
      drawStar(ctx, sx, sy, 8 * t, this.elapsed * 8 + i, RAINBOW_COLORS[i % RAINBOW_COLORS.length]);
    }
    ctx.restore();
  }

  _drawShockwaves(ctx) {
    for (const sw of this.shockwaves) {
      const u = Math.max(0, Math.min(1, sw.life / sw.maxLife));
      const rings = sw.rings || 1;
      ctx.save();
      for (let i = 0; i < rings; i++) {
        const rr = Math.max(4, sw.r - i * 16);
        ctx.globalAlpha = u * (1 - i * 0.22);
        ctx.strokeStyle = sw.rainbow
          ? RAINBOW_COLORS[i % RAINBOW_COLORS.length]
          : i === 0
            ? sw.color
            : '#FFC312';
        ctx.lineWidth = Math.max(2, (sw.lineWidth || 5) * u);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawLightningArcs(ctx) {
    for (const arc of this.lightningArcs) {
      if (!arc.points || arc.points.length < 2) continue;
      const u = Math.max(0, Math.min(1, arc.life / arc.maxLife));
      ctx.save();
      ctx.globalAlpha = u;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = arc.color || '#00E5FF';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = arc.color || '#00E5FF';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      arc.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawLowHpVignette(ctx, w, h) {
    const a = 0.14 + 0.12 * Math.sin(this.state.lowHpPulse);
    ctx.save();
    ctx.strokeStyle = `rgba(244, 63, 94, ${a.toFixed(3)})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.restore();
  }

  _drawProjectiles(ctx) {
    for (const p of this.projectiles) {
      if (p.elapsed < p.delay) continue;
      for (let i = p.trail.length - 1; i >= 0; i--) {
        const t = p.trail[i];
        const alpha = (1 - i / p.trail.length) * 0.78;
        const r = Math.max(3, p.radius * (1 - i * 0.085));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      if (p.style === 'twin_bolt') {
        const ang = Math.atan2(p.targetY - p.startY, p.targetX - p.startX);
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.45, 0);
        ctx.lineTo(-p.radius * 0.85, -p.radius * 0.62);
        ctx.lineTo(-p.radius * 0.45, 0);
        ctx.lineTo(-p.radius * 0.85, p.radius * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.radius * 0.15, 0, p.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.style === 'lava_orb') {
        ctx.shadowColor = '#FF5E3A';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#FF5E3A';
        ctx.strokeStyle = '#121826';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFC312';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.66, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x - p.radius * 0.22, p.y - p.radius * 0.22, p.radius * 0.32, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.style === 'frost_lance') {
        const ang = Math.atan2(p.targetY - p.startY, p.targetX - p.startX);
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#38BDF8';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.9, 0);
        ctx.lineTo(-p.radius * 0.9, -p.radius * 0.48);
        ctx.lineTo(-p.radius * 0.45, 0);
        ctx.lineTo(-p.radius * 0.9, p.radius * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.3, 0);
        ctx.lineTo(-p.radius * 0.35, -p.radius * 0.22);
        ctx.lineTo(-p.radius * 0.35, p.radius * 0.22);
        ctx.closePath();
        ctx.fill();
      } else if (p.style === 'galaxy_orb') {
        ctx.translate(p.x, p.y);
        ctx.shadowColor = '#7C3AED';
        ctx.shadowBlur = 20;
        ctx.strokeStyle = '#F472B6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius * 1.35, p.radius * 0.52, this.elapsed * 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#7C3AED';
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        drawStar(ctx, 0, 0, p.radius * 0.48, -this.elapsed * 10, '#FDE047');
      } else if (p.style === 'prism_star') {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 16;
        drawStar(ctx, p.x, p.y, p.radius * 1.15, this.elapsed * 12, p.color);
        ctx.shadowBlur = 0;
        drawStar(ctx, p.x, p.y, p.radius * 0.55, -this.elapsed * 12, '#FFFFFF');
      } else if (p.style === 'boss_wave') {
        ctx.translate(p.x, p.y);
        ctx.shadowColor = '#F43F5E';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#F43F5E';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, Math.PI * 0.55, Math.PI * 1.45);
        ctx.quadraticCurveTo(-p.radius * 0.35, 0, Math.cos(Math.PI * 0.55) * p.radius, Math.sin(Math.PI * 0.55) * p.radius);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (p.style === 'enemy_bomb') {
        ctx.translate(p.x, p.y);
        ctx.rotate(-this.elapsed * 9);
        ctx.shadowColor = '#9333EA';
        ctx.shadowBlur = 12;
        drawStar(ctx, 0, 0, p.radius * 1.05, 0, '#9333EA');
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#F43F5E';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.48, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#121826';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x - p.radius * 0.3, p.y - p.radius * 0.3, p.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawParticles(ctx) {
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.kind === 'star') {
        drawStar(ctx, pt.x, pt.y, pt.size, pt.rot, pt.color);
      } else if (pt.kind === 'sweat') {
        ctx.translate(pt.x, pt.y);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.quadraticCurveTo(pt.size * 0.8, 0, 0, pt.size);
        ctx.quadraticCurveTo(-pt.size * 0.8, 0, 0, -pt.size);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = '#121826';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawFloatingTexts(ctx) {
    for (const ft of this.floatingTexts) {
      const u = 1 - ft.life / ft.maxLife;
      const alpha = u < 0.7 ? 1 : Math.max(0, (1 - u) / 0.3);
      const scale = u < 0.2 ? 0.75 + (u / 0.2) * 0.38 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x, ft.y);
      ctx.scale(scale, scale);
      ctx.font = `900 ${ft.size}px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#121826';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }
}

return { VfxStage };

  })();

  (function (wordsMod, memoryMod, audioMod, vfxMod) {
    const { UNITS, ALL_WORDS, WORD_MAP, PRAISE_LINES, ENCOURAGE_LINES, BOSS_LINES } = wordsMod;
    const {
      WEAPONS,
      getCardState,
      recordReview,
      selectRoundWords,
      getWrongWords,
      getUnitProgress,
      unlockSticker,
      getUnlockedStickers,
      recordSessionResult,
      getDailyPlaySeconds,
      addDailyPlaySeconds,
      getProfile,
      addReward,
      getArsenal,
      buyOrEquipWeapon,
      toggleFavorite,
      isFavorite,
      getFavoriteWords,
      getSettings,
      saveSettings,
      getCustomWords,
      saveCustomWords,
    } = memoryMod;
    const { WORD_AUDIO_MAP, audio } = audioMod;
    const { VfxStage } = vfxMod;
/**
 * 《INK SQUAD · 小鱼彩墨行动》核心游戏状态机与全屏控制台 UI 控制器
 */

const STORAGE_KEY = 'xiaoyu_word_splash_v1';
const EYE_REST_INTERVAL_SEC = 900; // 15 分钟 = 900 秒
const ENEMY_RHYTHM_SEC = 6.5;

const DIFFICULTY_CONFIG = {
  easy: {
    id: 'easy',
    label: '轻松',
    rhythm: 8.5,
    bossP1: 9.0,
    bossP2: 7.5,
    bossP3: 6.0,
    enemyDmg: 10,
    wrongDmg: 6,
    rewardMult: 1.0,
    smartDistractor: false,
    resetComboOnHit: false,
  },
  normal: {
    id: 'normal',
    label: '标准',
    rhythm: 6.5,
    bossP1: 7.5,
    bossP2: 6.0,
    bossP3: 4.8,
    enemyDmg: 15,
    wrongDmg: 10,
    rewardMult: 1.25,
    smartDistractor: true,
    resetComboOnHit: true,
  },
  hard: {
    id: 'hard',
    label: '硬核',
    rhythm: 4.5,
    bossP1: 5.5,
    bossP2: 4.5,
    bossP3: 3.8,
    enemyDmg: 20,
    wrongDmg: 14,
    rewardMult: 1.6,
    smartDistractor: true,
    resetComboOnHit: true,
  },
};

function getDifficultyConfig() {
  return DIFFICULTY_CONFIG[state.difficulty] || DIFFICULTY_CONFIG.normal;
}

const PHONICS_DISTRACTORS = [
  'ba', 'pe', 'ti', 'er', 'oo', 'ea', 'sh', 'ch', 'le', 'ing',
  'ca', 'bo', 'ra', 'mi', 'su', 'lo', 'ke', 'ta', 'ni', 'pl',
];

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgNode(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function createSvgIcon(kind, className = 'ui-ico', color = null) {
  const svg = createSvgNode('svg', {
    class: className,
    viewBox: '0 0 20 20',
    fill: 'none',
    'aria-hidden': 'true',
  });
  if (color) svg.style.color = color;

  if (kind === 'speaker') {
    svg.append(
      createSvgNode('path', { d: 'M3 8h4l5-4v12l-5-4H3V8z', fill: 'currentColor' }),
      createSvgNode('path', {
        d: 'M14.5 6.5a5 5 0 0 1 0 7',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
      })
    );
  } else if (kind === 'star' || kind === 'star-empty') {
    svg.append(
      createSvgNode('path', {
        d: 'M10 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L10 14.3l-4.8 2.6.9-5.4L2.2 7.7l5.4-.8L10 2z',
        fill: kind === 'star' ? 'currentColor' : 'none',
        stroke: 'currentColor',
        'stroke-width': '1.6',
        'stroke-linejoin': 'round',
      })
    );
  } else if (kind === 'lock') {
    svg.append(
      createSvgNode('rect', {
        x: '4',
        y: '9',
        width: '12',
        height: '8',
        rx: '2',
        stroke: 'currentColor',
        'stroke-width': '1.8',
      }),
      createSvgNode('path', {
        d: 'M7 9V6.5a3 3 0 0 1 6 0V9',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
      })
    );
  } else if (kind === 'check') {
    svg.append(
      createSvgNode('path', {
        d: 'M4 10.5l4 4L16 6',
        stroke: 'currentColor',
        'stroke-width': '2.2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      })
    );
  } else if (kind === 'seed') {
    svg.append(
      createSvgNode('circle', {
        cx: '10',
        cy: '10',
        r: '6.5',
        stroke: 'currentColor',
        'stroke-width': '1.8',
      }),
      createSvgNode('path', {
        d: 'M10 6.5v4l2.5 1.5',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round',
      })
    );
  } else if (kind === 'play') {
    svg.append(createSvgNode('path', { d: 'M6 4l10 6-10 6V4z', fill: 'currentColor' }));
  } else if (kind === 'coin') {
    svg.append(
      createSvgNode('circle', {
        cx: '10',
        cy: '10',
        r: '7.5',
        fill: '#FFC312',
        stroke: '#121826',
        'stroke-width': '1.6',
      }),
      createSvgNode('path', {
        d: 'M10 5.4l1.4 3 3.2.5-2.3 2.2.5 3.2-2.8-1.5-2.8 1.5.5-3.2-2.3-2.2 3.2-.5 1.4-3z',
        fill: '#121826',
      })
    );
  } else if (kind === 'crest') {
    svg.append(
      createSvgNode('path', {
        d: 'M10 2l7 3v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V5l7-3z',
        fill: 'currentColor',
        'fill-opacity': '0.18',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linejoin': 'round',
      }),
      createSvgNode('circle', { cx: '10', cy: '10', r: '3', fill: 'currentColor' })
    );
  } else {
    svg.append(
      createSvgNode('path', {
        d: 'M11 2L4 11h6l-1 7 7-9h-6l1-7z',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linejoin': 'round',
      })
    );
  }

  return svg;
}

const BOSS_PROFILES = {
  boss_dj: {
    skin: 'boss_dj',
    name: 'DJ 墨水大魔王',
    title: 'DJ 墨水大魔王试炼场',
    img: 'assets/sprites/boss/charge.png',
    tip: '绝招「DJ 声波冲击刃」！进入红区（<35%）时答对触发 COUNTER! 双倍破甲！',
  },
  boss_octo: {
    skin: 'boss_octo',
    name: '深海章鱼机甲王',
    title: '深海章鱼机甲王试炼场',
    img: 'assets/sprites/boss_octo/charge.png',
    tip: '绝招「深海三连墨弹」！擅长扇形齐射，红区答对可完美打断！',
  },
  boss_dino: {
    skin: 'boss_dino',
    name: '积木暴龙霸王',
    title: '积木暴龙霸王试炼场',
    img: 'assets/sprites/boss_dino/charge.png',
    tip: '绝招「积木烈焰陨石」！高抛重击伤害炸裂，抓准红区反击破甲！',
  },
};

const UNIT_BOSS_SKIN = {
  'g3s1-u1': 'boss_dj',
  'g3s1-u2': 'boss_octo',
  'g3s1-u3': 'boss_dino',
  'g3s1-u4': 'boss_dj',
  'g3s2-u1': 'boss_octo',
  'g3s2-u2': 'boss_octo',
  'g3s2-u3': 'boss_dj',
  'g3s2-u4': 'boss_dino',
};

function createWeaponSvg(colors = ['#00D2FF', '#FF7A00'], weaponId = 'classic') {
  const c1 = colors[0] || '#00D2FF';
  const c2 = colors[1] || c1;
  const c3 = colors[2] || c2;
  const svg = createSvgNode('svg', {
    viewBox: '0 0 72 44',
    width: '66',
    height: '40',
    fill: 'none',
    'aria-hidden': 'true',
  });

  if (weaponId === 'frost_lance') {
    svg.append(
      createSvgNode('rect', { x: '12', y: '8', width: '24', height: '8', rx: '4', fill: c2, stroke: '#F8FAFC', 'stroke-width': '1.6' }),
      createSvgNode('path', { d: 'M8 17h44l14 3-14 4H25l-4 11H12l3-11H8V17z', fill: c1, stroke: '#F8FAFC', 'stroke-width': '2', 'stroke-linejoin': 'round' }),
      createSvgNode('polygon', { points: '56,15 68,20 56,25', fill: '#E0F2FE', stroke: '#0F172A', 'stroke-width': '1.4' })
    );
    return svg;
  }

  if (weaponId === 'bubble_gatling') {
    svg.append(
      createSvgNode('circle', { cx: '24', cy: '11', r: '7', fill: c3, stroke: '#F8FAFC', 'stroke-width': '1.8' }),
      createSvgNode('rect', { x: '12', y: '17', width: '32', height: '12', rx: '4', fill: c1, stroke: '#F8FAFC', 'stroke-width': '2' }),
      createSvgNode('rect', { x: '44', y: '15', width: '20', height: '3.5', rx: '1.5', fill: c2, stroke: '#0F172A', 'stroke-width': '1' }),
      createSvgNode('rect', { x: '44', y: '20.5', width: '22', height: '3.5', rx: '1.5', fill: c3, stroke: '#0F172A', 'stroke-width': '1' }),
      createSvgNode('rect', { x: '44', y: '26', width: '20', height: '3.5', rx: '1.5', fill: c2, stroke: '#0F172A', 'stroke-width': '1' }),
      createSvgNode('path', { d: 'M18 29h10l-3 10H14l4-10z', fill: c2, stroke: '#F8FAFC', 'stroke-width': '1.6' })
    );
    return svg;
  }

  if (weaponId === 'volt_whip') {
    svg.append(
      createSvgNode('path', { d: 'M12 15h34l6-3h12v14H52l-6-3H26l-4 11H12l3-11h-3V15z', fill: c2, stroke: '#F8FAFC', 'stroke-width': '2', 'stroke-linejoin': 'round' }),
      createSvgNode('rect', { x: '34', y: '11', width: '5', height: '16', rx: '2', fill: c1, stroke: '#0F172A', 'stroke-width': '1.3' }),
      createSvgNode('rect', { x: '42', y: '11', width: '5', height: '16', rx: '2', fill: c1, stroke: '#0F172A', 'stroke-width': '1.3' }),
      createSvgNode('path', { d: 'M59 13l-4 6h4l-2 6 6-7h-4l2-5z', fill: c1, stroke: '#0F172A', 'stroke-width': '1.1' })
    );
    return svg;
  }

  if (weaponId === 'galaxy_nova') {
    svg.append(
      createSvgNode('ellipse', { cx: '36', cy: '20', rx: '24', ry: '11', fill: c1, stroke: '#F8FAFC', 'stroke-width': '1.8' }),
      createSvgNode('ellipse', { cx: '36', cy: '20', rx: '14', ry: '5', fill: c2, stroke: '#FDE047', 'stroke-width': '1.5' }),
      createSvgNode('circle', { cx: '58', cy: '20', r: '6', fill: c3, stroke: '#0F172A', 'stroke-width': '1.6' }),
      createSvgNode('path', { d: 'M16 28h11l-4 10H13l3-10z', fill: c2, stroke: '#F8FAFC', 'stroke-width': '1.6' })
    );
    return svg;
  }

  if (weaponId === 'lava_cannon') {
    svg.append(
      createSvgNode('rect', { x: '14', y: '6', width: '28', height: '11', rx: '5', fill: c2, stroke: '#F8FAFC', 'stroke-width': '1.8' }),
      createSvgNode('path', { d: 'M8 16h44l10-3v16l-10-3H26l-4 11H12l3-11H8V16z', fill: c1, stroke: '#F8FAFC', 'stroke-width': '2', 'stroke-linejoin': 'round' }),
      createSvgNode('circle', { cx: '57', cy: '21', r: '5', fill: c2, stroke: '#0F172A', 'stroke-width': '1.5' })
    );
    return svg;
  }

  // classic / twin_cyan / prism_ult
  svg.append(
    createSvgNode('rect', {
      x: '14',
      y: '6',
      width: '26',
      height: '11',
      rx: '5',
      fill: c2,
      stroke: '#F8FAFC',
      'stroke-width': '1.8',
    }),
    createSvgNode('path', {
      d: 'M10 17h38l8-4h7v12h-8l-5 4H26l-4 10H12l3-10h-5V17z',
      fill: c1,
      stroke: '#F8FAFC',
      'stroke-width': '2',
      'stroke-linejoin': 'round',
    }),
    createSvgNode('rect', {
      x: '58',
      y: '14',
      width: '6',
      height: '10',
      rx: '2',
      fill: c3,
      stroke: '#0F172A',
      'stroke-width': '1.4',
    }),
    createSvgNode('circle', {
      cx: '26',
      cy: '22',
      r: '3',
      fill: '#0F172A',
    })
  );
  return svg;
}

const initialSettings = getSettings();

const state = {
  screen: 'home', // home | battle | result
  activeTab: 'lobby', // lobby | units | boss | wrong | arsenal
  mode: 'choice', // choice | phonics | spelling | mixed
  difficulty: initialSettings.difficulty || 'normal', // easy | normal | hard
  semester: 'g3s1', // g3s1 | g3s2 | stickers
  wrongSubTab: 'wrong', // wrong | favorites | custom
  selectedUnitId: UNITS[0]?.id || 'g3s1-u1',
  roundSize: initialSettings.roundSize || 10,

  bossTier: 15, // 15 | 25 | 40
  selectedBossSkin: 'boss_dj', // boss_dj | boss_octo | boss_dino
  arsenalPreviewWeaponId: null,
  isBossTrial: false,
  bossPhase: 1,
  interrupts: 0,

  unitId: null,
  customTitle: '',
  isWrongOnlyMode: false,
  roundWords: [],
  wordIndex: 0,
  encounters: [],
  encounterIndex: 0,
  questionStartedAt: 0,
  currentWordWrongOnce: false,
  currentWordUsedHint: false,

  heroHp: 100,
  heroMaxHp: 100,
  lowHpAlerted: false,
  lastDefeated: false,
  enemyRhythm: ENEMY_RHYTHM_SEC,
  enemyRhythmPaused: 0,

  combo: 0,
  maxCombo: 0,
  ultCharge: 0, // 0..3
  hasShield: false,
  showCnHint: true,
  isAnimatingShot: false,

  roundHitsCount: 0,
  roundXpEarned: 0,
  roundCoinsEarned: 0,
  roundLeveledUp: false,

  roundResults: new Map(), // wordId -> { word, firstTryRight, wrongAttempts }
  roundWrongWords: [],

  bossStartIndex: 7,
  bossMaxHp: 3,
  bossHp: 3,

  currentOptions: [],
  phonicsTiles: [],
  phonicsSlots: [],
  spellingHintedIndices: new Set(),

  dailySeconds: 0,
  unsavedSeconds: 0,
  nextEyeRestAt: EYE_REST_INTERVAL_SEC,
  eyeRestPending: false,
  eyeCountdownTimer: null,
};

let stage = null;
let arsenalStage = null;
const pendingTimers = new Set();

function scheduleTimer(fn, ms) {
  const id = setTimeout(() => {
    pendingTimers.delete(id);
    fn();
  }, ms);
  pendingTimers.add(id);
  return id;
}

function clearPendingTimers() {
  for (const id of pendingTimers) {
    clearTimeout(id);
  }
  pendingTimers.clear();
}

const $ = (id) => document.getElementById(id);

const els = {
  screens: {
    home: $('screen-home'),
    battle: $('screen-battle'),
    result: $('screen-result'),
  },
  tabPanels: {
    lobby: $('tab-lobby'),
    units: $('tab-units'),
    boss: $('tab-boss'),
    wrong: $('tab-wrong'),
    arsenal: $('tab-arsenal'),
  },
  tabWrongBadge: $('tab-wrong-badge'),
  homeTodayCount: $('home-today-count'),
  homeStickerCount: $('home-sticker-count'),
  stickersTabCount: $('stickers-tab-count'),
  homeEyeTimer: $('home-eye-timer'),
  btnHomeMute: $('btn-home-mute'),
  btnHomeBgm: $('btn-home-bgm'),
  btnQuickStart: $('btn-quick-start'),
  quickStartSub: $('quick-start-sub'),
  lobbyCurrentUnit: $('lobby-current-unit'),
  lobbyWrongStatus: $('lobby-wrong-status'),
  lobbyWrongCta: $('lobby-wrong-cta'),
  cardMissionUnits: $('card-mission-units'),
  cardMissionWrong: $('card-mission-wrong'),
  cardMissionStickers: $('card-mission-stickers'),

  homeLevel: $('home-level'),
  homeXpText: $('home-xp-text'),
  homeXpBar: $('home-xp-bar'),
  homeCoins: $('home-coins'),

  unitsSubtabTip: $('units-subtab-tip'),
  unitGrid: $('unit-grid'),
  stickerGallery: $('sticker-gallery'),

  bossTrialSummary: $('boss-trial-summary'),
  bossShowcaseTitle: $('boss-showcase-title'),
  bossShowcaseImg: $('boss-showcase-img'),
  bossShowcaseTip: $('boss-showcase-tip'),
  btnStartBossTrial: $('btn-start-boss-trial'),

  wrongCountNum: $('wrong-count-num'),
  favCountNum: $('fav-count-num'),
  customCountNum: $('custom-count-num'),
  btnReviewWrong: $('btn-review-wrong'),
  btnReviewFav: $('btn-review-fav'),
  subpanelWrong: $('subpanel-wrong'),
  subpanelFavorites: $('subpanel-favorites'),
  subpanelCustom: $('subpanel-custom'),
  wrongWordList: $('wrong-word-list'),
  favWordList: $('fav-word-list'),
  customWordsInput: $('custom-words-input'),
  customWordsStatus: $('custom-words-status'),
  btnSaveCustomOnly: $('btn-save-custom-only'),
  btnSaveCustomPlay: $('btn-save-custom-play'),

  arsenalCoins: $('arsenal-coins'),
  arsenalEquippedName: $('arsenal-equipped-name'),
  arsenalGrid: $('arsenal-grid'),
  arsenalPreviewCanvas: $('arsenal-preview-canvas'),
  arsenalPreviewName: $('arsenal-preview-name'),
  arsenalPreviewFx: $('arsenal-preview-fx'),
  btnArsenalDemo: $('btn-arsenal-demo'),

  btnBattleBack: $('btn-battle-back'),
  btnBattleEsc: $('btn-battle-esc'),
  battleUnitLabel: $('battle-unit-label'),
  battleProgressText: $('battle-progress-text'),
  battleEyeTimer: $('battle-eye-timer'),
  btnBattleMute: $('btn-battle-mute'),
  btnBattleBgm: $('btn-battle-bgm'),
  enemyRhythmBox: $('enemy-rhythm-box'),
  enemyRhythmTime: $('enemy-rhythm-time'),

  battleCanvas: $('battle-canvas'),
  hudHeroCard: $('hud-hero-card'),
  heroHpFill: $('hero-hp-fill'),
  heroHpText: $('hero-hp-text'),
  heroWeaponBadge: $('hero-weapon-badge'),
  shieldStatus: $('shield-status'),
  enemyHudName: $('enemy-hud-name'),
  enemyHpText: $('enemy-hp-text'),
  enemyHpTrail: $('enemy-hp-trail'),
  enemyHpFill: $('enemy-hp-fill'),
  enemyRhythmBarFill: $('enemy-rhythm-bar-fill'),
  enemyRhythmState: $('enemy-rhythm-state'),
  stageRoundPill: $('stage-round-pill'),
  bossBanner: $('boss-banner'),

  promptModeLabel: $('prompt-mode-label'),
  promptEmoji: $('prompt-emoji'),
  promptPhonetic: $('prompt-phonetic'),
  promptCn: $('prompt-cn'),
  bountyPill: $('bounty-pill'),
  btnReplayAudio: $('btn-replay-audio'),
  btnToggleCn: $('btn-toggle-cn'),
  btnToggleFav: $('btn-toggle-fav'),
  teacherLine: $('teacher-line'),
  actionGuide: $('action-guide'),
  correctionBox: $('correction-box'),
  correctionWord: $('correction-word'),
  correctionCn: $('correction-cn'),

  skillQ: $('skill-q'),
  skillE: $('skill-e'),
  skillR: $('skill-r'),

  comboBadge: $('combo-badge'),
  energyText: $('energy-text'),
  battleStarSlots: $('battle-star-slots'),
  choiceArea: $('choice-area'),
  phonicsArea: $('phonics-area'),
  phonicsSlots: $('phonics-slots'),
  phonicsTiles: $('phonics-tiles'),
  btnPhonicsUndo: $('btn-phonics-undo'),
  btnPhonicsClear: $('btn-phonics-clear'),
  spellingArea: $('spelling-area'),
  spellingSlots: $('spelling-slots'),
  spellingInput: $('spelling-input'),
  btnSpellingFire: $('btn-spelling-fire'),

  battleLevel: $('battle-level'),
  battleXpBar: $('battle-xp-bar'),
  battleXpText: $('battle-xp-text'),
  battleCoins: $('battle-coins'),

  resultStars: $('result-stars'),
  resultTitle: $('result-title'),
  resultSubtitle: $('result-subtitle'),
  resultGainXp: $('result-gain-xp'),
  resultGainCoins: $('result-gain-coins'),
  resultLevelupBadge: $('result-levelup-badge'),
  resultStickerCard: $('result-sticker-card'),
  resultStickerCrest: $('result-sticker-crest'),
  resultStickerName: $('result-sticker-name'),
  reportUnitName: $('report-unit-name'),
  metricTodayWords: $('metric-today-words'),
  metricAccuracy: $('metric-accuracy'),
  metricMaxCombo: $('metric-max-combo'),
  resultWordList: $('result-word-list'),
  btnResultRetryWrong: $('btn-result-retry-wrong'),
  btnResultReplay: $('btn-result-replay'),
  btnResultHome: $('btn-result-home'),

  modalEyeRest: $('modal-eye-rest'),
  eyeRestCountdown: $('eye-rest-countdown'),
  btnCloseEyeRest: $('btn-close-eye-rest'),
};

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(arr) {
  if (!arr || arr.length === 0) return '';
  return arr[Math.floor(Math.random() * arr.length)];
}

function romanPhase(p) {
  if (p === 2) return 'Ⅱ';
  if (p === 3) return 'Ⅲ';
  return 'Ⅰ';
}

function getCurrentRhythmMax() {
  const diff = getDifficultyConfig();
  if (state.isBossTrial) {
    if (state.bossPhase === 2) return diff.bossP2;
    if (state.bossPhase === 3) return diff.bossP3;
    return diff.bossP1;
  }
  const enc = getCurrentEncounter();
  const mult = enc?.rhythmMult || 1.0;
  return Number(Math.max(2.6, diff.rhythm * mult).toFixed(1));
}

function formatTimeMMSS(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function getTodayWordsCountSafe() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return Number(parsed?.daily?.[key]?.words) || 0;
  } catch {
    return 0;
  }
}

function isModalOpen() {
  return Boolean(els.modalEyeRest && !els.modalEyeRest.classList.contains('hidden'));
}

function switchScreen(name) {
  state.screen = name;
  Object.entries(els.screens).forEach(([k, el]) => {
    if (!el) return;
    el.classList.toggle('active', k === name);
  });
  if (name === 'battle' && stage) {
    requestAnimationFrame(() => stage.resize());
  }
}

function switchHomeTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.lobby-tab').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  Object.entries(els.tabPanels).forEach(([k, panel]) => {
    if (!panel) return;
    panel.classList.toggle('active', k === tabName);
  });
  if (tabName === 'arsenal') {
    ensureArsenalStage();
    requestAnimationFrame(() => {
      if (arsenalStage) {
        arsenalStage.resize();
        arsenalStage.setWeaponStyle(getArsenal().weapon);
      }
    });
  }
}

function syncAudioButtons() {
  const muted = audio.isMuted();
  const bgmOn = audio.isBgmOn();

  [els.btnHomeMute, els.btnBattleMute].forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle('is-off', muted);
    const lbl = btn.querySelector('.chip-label');
    if (lbl) lbl.textContent = muted ? '静音' : '音效';
  });

  [els.btnHomeBgm, els.btnBattleBgm].forEach((btn) => {
    if (!btn) return;
    const off = !bgmOn || muted;
    btn.classList.toggle('is-off', off);
    const lbl = btn.querySelector('.chip-label');
    if (lbl) lbl.textContent = off ? '音乐' : '音乐开';
  });
}

function syncProfileUI() {
  const prof = getProfile();
  const lvLabel = `特工等级 Lv.${String(prof.level).padStart(2, '0')}`;
  const pct = Math.max(0, Math.min(100, Math.round((prof.levelXp / prof.nextLevelXp) * 100)));

  if (els.homeLevel) els.homeLevel.textContent = lvLabel;
  if (els.homeXpText) els.homeXpText.textContent = `${prof.levelXp} / ${prof.nextLevelXp} XP`;
  if (els.homeXpBar) els.homeXpBar.style.width = `${pct}%`;
  if (els.homeCoins) els.homeCoins.textContent = String(prof.coins);

  if (els.battleLevel) els.battleLevel.textContent = lvLabel;
  if (els.battleXpText) els.battleXpText.textContent = `${prof.levelXp}/${prof.nextLevelXp}`;
  if (els.battleXpBar) els.battleXpBar.style.width = `${pct}%`;
  if (els.battleCoins) els.battleCoins.textContent = String(prof.coins);
}

function updateEyeTimersUI() {
  const formatted = formatTimeMMSS(state.dailySeconds);
  if (els.homeEyeTimer) els.homeEyeTimer.textContent = formatted;
  if (els.battleEyeTimer) els.battleEyeTimer.textContent = formatted;
}

/* =========================================================
   首页大厅 & 5 Tab 渲染
   ========================================================= */

function getSelectedUnit() {
  return (
    UNITS.find((u) => u.id === state.selectedUnitId) ||
    UNITS.find((u) => u.grade === state.semester) ||
    UNITS[0]
  );
}

function renderHome() {
  const unlockedStickers = getUnlockedStickers();
  const wrongWords = getWrongWords();
  const favoriteWords = getFavoriteWords();
  const customWords = getCustomWords();
  const todayWords = getTodayWordsCountSafe();
  const currentUnit = getSelectedUnit();

  if (els.homeTodayCount) els.homeTodayCount.textContent = String(todayWords);
  if (els.homeStickerCount) {
    els.homeStickerCount.textContent = `${unlockedStickers.length}/${UNITS.length}`;
  }
  if (els.stickersTabCount) {
    els.stickersTabCount.textContent = `${unlockedStickers.length}/${UNITS.length}`;
  }

  if (els.tabWrongBadge) {
    els.tabWrongBadge.textContent = String(wrongWords.length);
    els.tabWrongBadge.classList.toggle('hidden', wrongWords.length === 0);
  }

  if (els.lobbyCurrentUnit && currentUnit) {
    const semShort = currentUnit.grade === 'g3s2' ? '三下' : '三上';
    els.lobbyCurrentUnit.textContent = `${semShort} ${currentUnit.unitLabel} · ${currentUnit.title}`;
  }

  if (els.quickStartSub && currentUnit) {
    const semShort = currentUnit.grade === 'g3s2' ? '三下' : '三上';
    els.quickStartSub.textContent = `${semShort} ${currentUnit.unitLabel} · ${state.roundSize}词行动`;
  }

  if (els.lobbyWrongStatus && els.lobbyWrongCta) {
    if (wrongWords.length > 0) {
      els.lobbyWrongStatus.textContent = `FSRS 待巩固 ${wrongWords.length} 词 · 收藏 ${favoriteWords.length} 词`;
      els.lobbyWrongCta.textContent = '直接开练 →';
    } else {
      els.lobbyWrongStatus.textContent = `当前零错词 · 收藏 ${favoriteWords.length} 词`;
      els.lobbyWrongCta.textContent = '管理词单 →';
    }
  }

  // 模式海报卡 & 难度 & 轮次词数 & 年级 Tab 高亮
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.mode);
  });
  document.querySelectorAll('.difficulty-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.difficulty === state.difficulty);
  });
  document.querySelectorAll('.round-size-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.roundSize) === state.roundSize);
  });
  document.querySelectorAll('.grade-tab').forEach((tab) => {
    const active = tab.dataset.semester === state.semester;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  renderUnitsOrStickers(unlockedStickers);
  renderBossTab();
  renderWrongAndFavoritesTab(wrongWords, favoriteWords, customWords);
  renderArsenalTab();
  syncProfileUI();
  updateEyeTimersUI();
  syncAudioButtons();
}

function renderUnitsOrStickers(unlockedStickers) {
  const showStickers = state.semester === 'stickers';
  if (els.unitGrid) els.unitGrid.classList.toggle('hidden', showStickers);
  if (els.stickerGallery) els.stickerGallery.classList.toggle('hidden', !showStickers);

  if (els.unitsSubtabTip) {
    els.unitsSubtabTip.textContent = showStickers
      ? '通关每个单元的 Boss 关卡即可点亮对应潮玩徽章'
      : '选择任一竞技场关卡，击败守关 Boss 解锁专属潮玩贴纸';
  }

  if (showStickers) {
    renderStickersTab(unlockedStickers);
  } else {
    renderUnitGrid();
  }
}

function renderUnitGrid() {
  if (!els.unitGrid) return;
  els.unitGrid.textContent = '';

  const semesterUnits = UNITS.filter((u) => u.grade === state.semester);

  for (const unit of semesterUnits) {
    const prog = getUnitProgress(unit.id);
    const pct = prog.total > 0 ? Math.round((prog.mastered / prog.total) * 100) : 0;
    const isSelected = unit.id === state.selectedUnitId;

    const card = document.createElement('article');
    card.className = `unit-card ${isSelected ? 'is-selected' : ''}`;

    const top = document.createElement('div');
    top.className = 'unit-top';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'unit-title-wrap';

    const iconBox = document.createElement('div');
    iconBox.className = 'unit-icon';
    iconBox.appendChild(createSvgIcon('crest', 'ui-ico-lg', unit.themeColor || '#00E5FF'));

    const titleCopy = document.createElement('div');
    const code = document.createElement('div');
    code.className = 'unit-code';
    code.textContent = `${unit.gradeLabel} · ${unit.unitLabel}`;

    const h3 = document.createElement('h3');
    h3.className = 'unit-name';
    h3.textContent = unit.title;

    const sub = document.createElement('p');
    sub.className = 'unit-cn';
    sub.textContent = `共 ${prog.total} 个核心单词`;

    titleCopy.append(code, h3, sub);
    titleWrap.append(iconBox, titleCopy);

    const stickerBadge = document.createElement('span');
    stickerBadge.className = `unit-sticker-badge ${prog.stickerUnlocked ? 'unlocked' : 'locked'}`;
    stickerBadge.appendChild(createSvgIcon(prog.stickerUnlocked ? 'star' : 'lock', 'ui-ico-sm'));
    const badgeLabel = document.createElement('span');
    badgeLabel.textContent = unit.sticker?.name || (prog.stickerUnlocked ? '已解锁' : '未解锁');
    stickerBadge.appendChild(badgeLabel);

    top.append(titleWrap, stickerBadge);

    const metaRow = document.createElement('div');
    metaRow.className = 'unit-meta-row';

    const masteryText = document.createElement('span');
    masteryText.textContent = `已掌握 ${prog.mastered}/${prog.total} 词 (${pct}%)`;

    const bossTag = document.createElement('span');
    bossTag.className = 'boss-tag';
    bossTag.textContent = `Boss: ${unit.bossName || 'DJ 墨水大魔王'}`;

    metaRow.append(masteryText, bossTag);

    const track = document.createElement('div');
    track.className = 'progress-track';
    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    const footer = document.createElement('div');
    footer.className = 'unit-footer';

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'unit-select-btn';
    selectBtn.textContent = isSelected ? '当前出战' : '设为出战';
    selectBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      state.selectedUnitId = unit.id;
      renderHome();
    });

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'unit-start-btn';
    startBtn.appendChild(createSvgIcon('play', 'ui-ico-sm'));
    const startLabel = document.createElement('span');
    startLabel.textContent = prog.wrongCount > 0 ? `出战本关（含 ${prog.wrongCount} 待巩固）` : '出战本关';
    startBtn.appendChild(startLabel);
    startBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      state.selectedUnitId = unit.id;
      startUnitRound(unit.id, false);
    });

    footer.append(selectBtn, startBtn);
    card.append(top, metaRow, track, footer);
    els.unitGrid.appendChild(card);
  }
}

function renderStickersTab(unlockedStickers) {
  if (!els.stickerGallery) return;
  const unlockedMap = new Map(unlockedStickers.map((s) => [s.unitId, s]));
  els.stickerGallery.textContent = '';

  for (const unit of UNITS) {
    const rec = unlockedMap.get(unit.id);
    const cell = document.createElement('div');
    cell.className = `sticker-cell ${rec ? 'unlocked' : 'locked'}`;

    const crestBox = document.createElement('div');
    crestBox.className = 'sticker-crest-box';
    crestBox.appendChild(
      createSvgIcon('crest', 'ui-ico-lg', rec ? unit.themeColor || '#C6FF00' : '#94A3B8')
    );

    const name = document.createElement('div');
    name.className = 'sticker-cell-name';
    name.textContent = unit.sticker?.name || unit.title;

    const unitText = document.createElement('div');
    unitText.className = 'sticker-cell-unit';
    if (rec) {
      const starsRow = document.createElement('span');
      starsRow.className = 'sticker-stars-row';
      for (let i = 0; i < 3; i++) {
        starsRow.appendChild(createSvgIcon(i < rec.bestStars ? 'star' : 'star-empty', 'ui-ico-sm'));
      }
      const txt = document.createElement('span');
      txt.textContent = '已收集';
      unitText.append(starsRow, txt);
    } else {
      unitText.appendChild(createSvgIcon('lock', 'ui-ico-sm'));
      const txt = document.createElement('span');
      txt.textContent = `通关 ${unit.unitLabel} 解锁`;
      unitText.appendChild(txt);
    }

    cell.append(crestBox, name, unitText);
    els.stickerGallery.appendChild(cell);
  }
}

function renderBossTab() {
  document.querySelectorAll('.boss-select-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.bossSkin === state.selectedBossSkin);
  });
  document.querySelectorAll('.boss-tier-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.bossTier) === state.bossTier);
  });
  document.querySelectorAll('.boss-mode-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.bossMode === state.mode);
  });

  const bossProf = BOSS_PROFILES[state.selectedBossSkin] || BOSS_PROFILES.boss_dj;
  if (els.bossShowcaseTitle) els.bossShowcaseTitle.textContent = bossProf.title;
  if (els.bossShowcaseImg) {
    els.bossShowcaseImg.src = bossProf.img;
    els.bossShowcaseImg.alt = bossProf.name;
    els.bossShowcaseImg.style.display = '';
  }
  if (els.bossShowcaseTip) els.bossShowcaseTip.textContent = bossProf.tip;

  if (els.bossTrialSummary) {
    const tierName =
      state.bossTier === 40 ? '极限试炼' : state.bossTier === 25 ? '精英试炼' : '标准试炼';
    const modeName =
      state.mode === 'mixed'
        ? '混合突击'
        : state.mode === 'spelling'
          ? '键盘拼写'
          : state.mode === 'phonics'
            ? '自然拼读'
            : '听音选词';
    const diffName = getDifficultyConfig().label;
    els.bossTrialSummary.textContent = `当前配置：${bossProf.name} · ${tierName}（${state.bossTier} 词）· ${diffName}难度 · ${modeName}`;
  }
}

function speakWordWithFeedback(wordText, btnEl = null) {
  if (!wordText) return;
  audio.unlock();
  if (btnEl) btnEl.classList.add('is-speaking');
  audio.speakWord(wordText, {
    onEnd: () => {
      if (btnEl) btnEl.classList.remove('is-speaking');
    },
  });
}

function createWordListCard(word, extraText, onFavChanged) {
  const item = document.createElement('div');
  item.className = 'wrong-word-card';

  const main = document.createElement('div');
  main.className = 'wrong-word-main';

  const en = document.createElement('span');
  en.className = 'wrong-word-en';
  en.textContent = word.en;

  const meta = document.createElement('span');
  meta.className = 'wrong-word-meta';
  meta.textContent = extraText;

  main.append(en, meta);

  const actions = document.createElement('div');
  actions.className = 'word-card-actions';

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  const faved = isFavorite(word.id);
  favBtn.className = `word-fav-btn ${faved ? 'active' : ''}`;
  favBtn.title = faved ? '取消收藏' : '收藏此词';
  favBtn.setAttribute('aria-label', faved ? `取消收藏 ${word.en}` : `收藏 ${word.en}`);
  favBtn.appendChild(createSvgIcon(faved ? 'star' : 'star-empty', 'ui-ico-sm'));
  favBtn.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    toggleFavorite(word.id);
    if (typeof onFavChanged === 'function') onFavChanged();
  });

  const speakBtn = document.createElement('button');
  speakBtn.type = 'button';
  speakBtn.className = 'word-speak-btn';
  speakBtn.title = `听 ${word.en} 发音`;
  speakBtn.setAttribute('aria-label', `听 ${word.en} 发音`);
  speakBtn.appendChild(createSvgIcon('speaker', 'ui-ico'));
  speakBtn.addEventListener('click', () => {
    speakWordWithFeedback(word.en, speakBtn);
  });

  actions.append(favBtn, speakBtn);
  item.append(main, actions);
  return item;
}

function renderWrongAndFavoritesTab(wrongWords, favoriteWords, customWords) {
  if (els.wrongCountNum) els.wrongCountNum.textContent = String(wrongWords.length);
  if (els.favCountNum) els.favCountNum.textContent = String(favoriteWords.length);
  if (els.customCountNum) els.customCountNum.textContent = String(customWords.length);

  document.querySelectorAll('.wrong-subtab').forEach((btn) => {
    const active = btn.dataset.wrongSubtab === state.wrongSubTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  if (els.subpanelWrong) els.subpanelWrong.classList.toggle('hidden', state.wrongSubTab !== 'wrong');
  if (els.subpanelFavorites) els.subpanelFavorites.classList.toggle('hidden', state.wrongSubTab !== 'favorites');
  if (els.subpanelCustom) els.subpanelCustom.classList.toggle('hidden', state.wrongSubTab !== 'custom');

  if (els.btnReviewWrong) {
    els.btnReviewWrong.classList.toggle('hidden', state.wrongSubTab !== 'wrong');
    els.btnReviewWrong.disabled = wrongWords.length === 0;
  }
  if (els.btnReviewFav) {
    els.btnReviewFav.classList.toggle('hidden', state.wrongSubTab !== 'favorites');
    els.btnReviewFav.disabled = favoriteWords.length === 0;
  }

  // 1. 错词特训列表
  if (els.wrongWordList) {
    els.wrongWordList.textContent = '';
    if (wrongWords.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'wrong-empty-box';
      empty.textContent = '当前没有 FSRS 待巩固错词，继续保持高命中率！';
      els.wrongWordList.appendChild(empty);
    } else {
      for (const word of wrongWords) {
        const cardState = getCardState(word.id);
        els.wrongWordList.appendChild(
          createWordListCard(
            word,
            `${word.zh} ${word.phonetic || ''} · 失误 ${cardState.wrongCount} 次`,
            () => renderHome()
          )
        );
      }
    }
  }

  // 2. 我的收藏词列表
  if (els.favWordList) {
    els.favWordList.textContent = '';
    if (favoriteWords.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'wrong-empty-box';
      empty.textContent = '还没有收藏单词，在战斗题卡或结算清单点击小星星即可收藏！';
      els.favWordList.appendChild(empty);
    } else {
      for (const word of favoriteWords) {
        els.favWordList.appendChild(
          createWordListCard(
            word,
            `${word.zh} ${word.phonetic || ''}`,
            () => renderHome()
          )
        );
      }
    }
  }

  // 3. 自定义词表回显
  if (els.customWordsStatus) {
    els.customWordsStatus.textContent = `已保存 ${customWords.length} 词`;
  }
  if (els.customWordsInput && document.activeElement !== els.customWordsInput && !els.customWordsInput.value && customWords.length > 0) {
    els.customWordsInput.value = customWords.map((w) => `${w.en},${w.zh}`).join('\n');
  }
}

function ensureArsenalStage() {
  if (!arsenalStage && els.arsenalPreviewCanvas) {
    arsenalStage = new VfxStage(els.arsenalPreviewCanvas);
    arsenalStage.setWeaponStyle(getArsenal().weapon);
  }
}

let arsenalDemoTimer = null;

function fireArsenalDemo(weapon, opts = {}) {
  ensureArsenalStage();
  const fallbackWeapon = WEAPONS.find((w) => w.id === state.arsenalPreviewWeaponId) || getArsenal().weapon;
  const targetWeapon = weapon || fallbackWeapon;
  if (!targetWeapon) return;
  state.arsenalPreviewWeaponId = targetWeapon.id;

  if (els.arsenalPreviewName) els.arsenalPreviewName.textContent = targetWeapon.name;
  if (els.arsenalPreviewFx) els.arsenalPreviewFx.textContent = targetWeapon.desc;

  if (els.arsenalGrid) {
    els.arsenalGrid.querySelectorAll('.weapon-card').forEach((cardEl) => {
      cardEl.classList.toggle('is-previewing', cardEl.dataset.weaponId === targetWeapon.id);
    });
  }

  const runFire = () => {
    audio.playBubbleLaunch(targetWeapon.id);
    if (arsenalStage) {
      requestAnimationFrame(() => {
        arsenalStage.resize();
        arsenalStage.playWeaponDemo(targetWeapon);
      });
    }
  };

  if (arsenalDemoTimer) {
    clearTimeout(arsenalDemoTimer);
    arsenalDemoTimer = null;
  }

  const previewBar = els.arsenalPreviewCanvas?.closest('.arsenal-preview-bar');
  const scrollWrap = document.querySelector('.home-stage');
  let needScroll = false;
  if (previewBar && scrollWrap && opts.autoScroll !== false) {
    const pRect = previewBar.getBoundingClientRect();
    const sRect = scrollWrap.getBoundingClientRect();
    if (pRect.top < sRect.top - 4 || pRect.bottom > sRect.bottom + 4) {
      needScroll = true;
    }
  }

  if (needScroll && previewBar) {
    previewBar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    arsenalDemoTimer = setTimeout(() => {
      arsenalDemoTimer = null;
      runFire();
    }, 320);
  } else {
    runFire();
  }
}

function renderArsenalTab() {
  const arsenal = getArsenal();
  const previewWeapon = WEAPONS.find((w) => w.id === state.arsenalPreviewWeaponId) || arsenal.weapon;
  if (!state.arsenalPreviewWeaponId && arsenal.weapon) {
    state.arsenalPreviewWeaponId = arsenal.weapon.id;
  }
  if (els.arsenalCoins) els.arsenalCoins.textContent = String(arsenal.coins);
  if (els.arsenalEquippedName) els.arsenalEquippedName.textContent = arsenal.weapon.name;
  if (els.arsenalPreviewName) els.arsenalPreviewName.textContent = previewWeapon.name;
  if (els.arsenalPreviewFx) els.arsenalPreviewFx.textContent = previewWeapon.desc;
  if (!els.arsenalGrid) return;

  els.arsenalGrid.textContent = '';
  for (const weapon of WEAPONS) {
    const owned = arsenal.owned.includes(weapon.id);
    const equipped = arsenal.equipped === weapon.id;
    const isPreviewing = previewWeapon.id === weapon.id;

    const card = document.createElement('article');
    card.className = `weapon-card ${equipped ? 'is-equipped' : ''} ${isPreviewing ? 'is-previewing' : ''}`.trim();
    card.dataset.weaponId = weapon.id;

    const top = document.createElement('div');
    top.className = 'weapon-card-top';

    const preview = document.createElement('div');
    preview.className = 'weapon-gun-preview';
    preview.appendChild(createWeaponSvg(weapon.colors, weapon.id));

    const info = document.createElement('div');
    info.className = 'weapon-info';

    const titleRow = document.createElement('div');
    titleRow.className = 'weapon-title-row';

    const name = document.createElement('h3');
    name.className = 'weapon-name';
    name.textContent = weapon.name;

    const tag = document.createElement('span');
    tag.className = 'weapon-tag';
    tag.textContent = weapon.tag;

    titleRow.append(name, tag);

    const desc = document.createElement('p');
    desc.className = 'weapon-desc';
    desc.textContent = weapon.desc;

    info.append(titleRow, desc);
    top.append(preview, info);

    const trail = document.createElement('div');
    trail.className = 'weapon-trail-preview';
    const stops = weapon.colors.length >= 2 ? weapon.colors.join(', ') : `${weapon.colors[0]}, ${weapon.colors[0]}`;
    trail.style.background = `linear-gradient(90deg, ${stops})`;

    const footer = document.createElement('div');
    footer.className = 'weapon-card-footer';

    const priceBadge = document.createElement('span');
    priceBadge.className = 'weapon-price-badge';
    if (owned) {
      priceBadge.appendChild(createSvgIcon('check', 'ui-ico-sm', '#15803D'));
      const txt = document.createElement('span');
      txt.textContent = equipped ? '当前已装备' : '已解锁';
      priceBadge.appendChild(txt);
    } else {
      priceBadge.appendChild(createSvgIcon('coin', 'ui-ico-sm'));
      const txt = document.createElement('span');
      txt.textContent = `${weapon.price} 星币`;
      priceBadge.appendChild(txt);
    }

    const demoBtn = document.createElement('button');
    demoBtn.type = 'button';
    demoBtn.className = 'weapon-demo-btn';
    demoBtn.textContent = '试射';
    demoBtn.addEventListener('click', () => {
      audio.unlock();
      fireArsenalDemo(weapon);
    });

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    if (equipped) {
      actionBtn.className = 'weapon-action-btn is-equipped';
      actionBtn.textContent = '已装备';
      actionBtn.disabled = true;
    } else if (owned) {
      actionBtn.className = 'weapon-action-btn';
      actionBtn.textContent = '装备水枪';
    } else {
      actionBtn.className = 'weapon-action-btn is-buy';
      actionBtn.textContent = `花费 ${weapon.price} 星币解锁`;
      actionBtn.disabled = arsenal.coins < weapon.price;
    }

    actionBtn.addEventListener('click', () => {
      audio.unlock();
      const res = buyOrEquipWeapon(weapon.id);
      if (res.ok) {
        audio.playSfx(res.reason === 'purchased' ? 'success' : 'click');
        state.arsenalPreviewWeaponId = res.arsenal.weapon.id;
        if (stage) stage.setWeaponStyle(res.arsenal.weapon);
        renderHome();
        fireArsenalDemo(res.arsenal.weapon);
      } else {
        audio.playSfx('error');
      }
    });

    const rightActions = document.createElement('div');
    rightActions.className = 'weapon-card-actions';
    rightActions.append(demoBtn, actionBtn);

    footer.append(priceBadge, rightActions);
    card.append(top, trail, footer);
    els.arsenalGrid.appendChild(card);
  }
}

/* =========================================================
   战斗回合管理
   ========================================================= */

function ensureStage() {
  if (!stage && els.battleCanvas) {
    stage = new VfxStage(els.battleCanvas, {
      onHpTrailTick: (hp, hpTrail, maxHp) => {
        syncEnemyHpBar(hp, hpTrail, maxHp);
      },
      onBossSneeze: () => {
        if (state.screen !== 'battle' || !isCurrentBoss()) return;
        const line = pickRandom(BOSS_LINES?.sneeze) || 'DJ 墨水大魔王喷出墨雾，看准字母继续射！';
        setTeacherLine(line);
      },
    });
    stage.setWeaponStyle(getArsenal().weapon);
  }
}

function makeEncounter(archetype, hp, unit, opts = {}) {
  const safeHp = Math.max(1, hp);
  const seq = Number(opts.seq) || 0;
  if (archetype === 'boss') {
    const bossSkin = opts.bossSkinOverride || (unit?.id && UNIT_BOSS_SKIN[unit.id]) || 'boss_dj';
    const bossProf = BOSS_PROFILES[bossSkin] || BOSS_PROFILES.boss_dj;
    const displayName = opts.bossSkinOverride
      ? bossProf.name
      : unit?.bossName || bossProf.name;
    return {
      enemyType: 'boss',
      archetype: 'boss',
      skin: bossProf.skin,
      name: `${displayName} · Boss`,
      maxHp: safeHp,
      hp: safeHp,
      rhythmMult: 1.0,
      coinBonus: 8,
    };
  }
  if (archetype === 'elite') {
    return {
      enemyType: 'slime',
      archetype: 'elite',
      skin: 'enemy_bot',
      name: '双盾铁甲机器人 [ELITE]',
      maxHp: safeHp,
      hp: safeHp,
      rhythmMult: 0.9,
      coinBonus: 4,
    };
  }
  if (archetype === 'raider') {
    return {
      enemyType: 'slime',
      archetype: 'raider',
      skin: 'enemy_skate',
      name: '霓虹滑板小子 [SPEED]',
      maxHp: safeHp,
      hp: safeHp,
      rhythmMult: 0.74,
      coinBonus: 6,
    };
  }
  const useJelly = seq % 2 === 1 || (unit && (unit.id.endsWith('u2') || unit.id.endsWith('u4')));
  return {
    enemyType: 'slime',
    archetype: 'normal',
    skin: useJelly ? 'enemy_jelly' : 'slime',
    name: useJelly ? '弹簧果冻怪' : '街头涂鸦小恶魔',
    maxHp: safeHp,
    hp: safeHp,
    rhythmMult: 1.0,
    coinBonus: 0,
  };
}

function buildEncounterPlan(totalWords, isBossTrial, unit) {
  const n = Math.max(1, Number(totalWords) || 1);
  if (isBossTrial) {
    return [makeEncounter('boss', n, unit, { bossSkinOverride: state.selectedBossSkin })];
  }
  if (n === 5) {
    return [
      makeEncounter('normal', 1, unit, { seq: 0 }),
      makeEncounter('elite', 2, unit, { seq: 1 }),
      makeEncounter('boss', 2, unit, { seq: 2 }),
    ];
  }
  if (n === 10) {
    return [
      makeEncounter('normal', 1, unit, { seq: 0 }),
      makeEncounter('elite', 2, unit, { seq: 1 }),
      makeEncounter('raider', 1, unit, { seq: 2 }),
      makeEncounter('normal', 1, unit, { seq: 3 }),
      makeEncounter('elite', 2, unit, { seq: 4 }),
      makeEncounter('boss', 3, unit, { seq: 5 }),
    ];
  }
  if (n === 15) {
    return [
      makeEncounter('normal', 1, unit, { seq: 0 }),
      makeEncounter('elite', 2, unit, { seq: 1 }),
      makeEncounter('raider', 1, unit, { seq: 2 }),
      makeEncounter('normal', 1, unit, { seq: 3 }),
      makeEncounter('elite', 2, unit, { seq: 4 }),
      makeEncounter('raider', 1, unit, { seq: 5 }),
      makeEncounter('elite', 2, unit, { seq: 6 }),
      makeEncounter('boss', 5, unit, { seq: 7 }),
    ];
  }
  if (n <= 4) {
    const plan = [];
    for (let i = 0; i < n; i++) {
      plan.push(makeEncounter(i === n - 1 ? 'elite' : 'normal', 1, unit, { seq: i }));
    }
    return plan;
  }

  const bossHp = Math.min(4, Math.max(2, Math.floor(n * 0.3)));
  let rem = n - bossHp;
  const plan = [];
  const pattern = ['normal', 'elite', 'raider'];
  let idx = 0;
  while (rem > 0) {
    const arch = pattern[idx % pattern.length];
    const hp = arch === 'elite' && rem >= 2 ? 2 : 1;
    plan.push(makeEncounter(arch, hp, unit, { seq: idx }));
    rem -= hp;
    idx += 1;
  }
  plan.push(makeEncounter('boss', bossHp, unit, { seq: idx }));
  return plan;
}

function getCurrentWord() {
  return state.roundWords[state.wordIndex] || null;
}

function getCurrentEncounter() {
  if (!state.encounters || state.encounters.length === 0) return null;
  return state.encounters[state.encounterIndex] || state.encounters[state.encounters.length - 1] || null;
}

function isCurrentBoss() {
  if (state.isBossTrial) return true;
  return getCurrentEncounter()?.enemyType === 'boss';
}

function getEffectiveMode() {
  if (state.mode !== 'mixed') return state.mode;
  const enc = getCurrentEncounter();
  if (state.isBossTrial) {
    if (state.wordIndex % 3 === 2) return 'spelling';
    return state.wordIndex % 2 === 1 ? 'phonics' : 'choice';
  }
  if (!enc || enc.archetype === 'normal') return 'choice';
  if (enc.archetype === 'elite') {
    return enc.hp === enc.maxHp ? 'choice' : 'phonics';
  }
  if (enc.archetype === 'raider') return 'phonics';
  if (enc.hp <= 1 || state.wordIndex % 3 === 2) return 'spelling';
  return enc.hp % 2 === 0 ? 'choice' : 'phonics';
}

function getTotalEncounters() {
  if (state.isBossTrial) return state.roundWords.length;
  return Math.max(1, state.encounters.length);
}

function getCurrentEncounterNumber() {
  if (state.isBossTrial) return state.wordIndex + 1;
  return Math.min(getTotalEncounters(), state.encounterIndex + 1);
}

function startUnitRound(unitId, wrongOnly = false) {
  clearPendingTimers();
  const selected = selectRoundWords(unitId, state.roundSize, { wrongOnly });
  if (!selected || selected.length === 0) return;
  beginRound({
    unitId,
    isWrongOnlyMode: wrongOnly,
    isBossTrial: false,
    words: selected,
  });
}

function startCustomWrongRound(wordsList, title = '错词特训') {
  clearPendingTimers();
  if (!wordsList || wordsList.length === 0) return;
  beginRound({
    unitId: null,
    customTitle: title,
    isWrongOnlyMode: true,
    isBossTrial: false,
    words: wordsList.slice(0, state.roundSize),
  });
}

function startCustomWordsRound(wordsList, title = '自定义词表') {
  clearPendingTimers();
  if (!wordsList || wordsList.length === 0) return;
  beginRound({
    unitId: null,
    customTitle: title,
    isWrongOnlyMode: false,
    isBossTrial: false,
    words: wordsList,
  });
}

function startBossTrial(tier = state.bossTier) {
  clearPendingTimers();
  const count = Math.max(10, Number(tier) || 15);
  state.bossTier = count;
  const words = selectRoundWords(null, count, { wrongOnly: false });
  if (!words || words.length === 0) return;
  beginRound({
    unitId: null,
    customTitle: `Boss 试炼 (${count}词)`,
    isWrongOnlyMode: false,
    isBossTrial: true,
    words: shuffleArray(words),
  });
}

function beginRound({ unitId, customTitle = '', isWrongOnlyMode = false, isBossTrial = false, words }) {
  ensureStage();
  state.unitId = unitId;
  state.customTitle = customTitle;
  state.isWrongOnlyMode = isWrongOnlyMode;
  state.isBossTrial = isBossTrial;
  state.bossPhase = 1;
  state.interrupts = 0;

  state.roundWords = words;
  state.wordIndex = 0;

  state.heroHp = 100;
  state.heroMaxHp = 100;
  state.lowHpAlerted = false;
  state.lastDefeated = false;
  state.showCnHint = state.difficulty !== 'hard';

  const unit = unitId ? UNITS.find((u) => u.id === unitId) : null;
  state.encounters = buildEncounterPlan(words.length, isBossTrial, unit);
  state.encounterIndex = 0;

  state.enemyRhythm = getCurrentRhythmMax();
  state.enemyRhythmPaused = 0;

  state.combo = 0;
  state.maxCombo = 0;
  state.ultCharge = 0;
  state.hasShield = false;
  state.isAnimatingShot = false;

  state.roundHitsCount = 0;
  state.roundXpEarned = 0;
  state.roundCoinsEarned = 0;
  state.roundLeveledUp = false;

  state.roundResults = new Map();
  state.roundWrongWords = [];

  for (const w of words) {
    state.roundResults.set(w.id, {
      word: w,
      firstTryRight: true,
      wrongAttempts: 0,
    });
  }

  const bossEnc = state.encounters.find((e) => e.enemyType === 'boss');
  if (isBossTrial) {
    state.bossStartIndex = 0;
    state.bossMaxHp = words.length;
    state.bossHp = words.length;
  } else if (bossEnc) {
    state.bossStartIndex = words.length - bossEnc.maxHp;
    state.bossMaxHp = bossEnc.maxHp;
    state.bossHp = bossEnc.hp;
  } else {
    state.bossStartIndex = words.length + 1;
    state.bossMaxHp = 0;
    state.bossHp = 0;
  }

  if (stage) {
    stage.resetArenaInk();
    stage.setWeaponStyle(getArsenal().weapon);
    stage.setHeroHp(state.heroHp, state.heroMaxHp);
  }

  if (els.battleUnitLabel) {
    if (isBossTrial) {
      els.battleUnitLabel.textContent = `Boss 试炼 / 阶段 Ⅰ · ${words.length}词`;
    } else if (unit) {
      const semShort = unit.grade === 'g3s2' ? '三下' : '三上';
      els.battleUnitLabel.textContent = `彩墨行动 / ${semShort} ${unit.unitLabel}`;
    } else {
      els.battleUnitLabel.textContent = `彩墨行动 / ${customTitle || '错词特训'}`;
    }
  }

  switchScreen('battle');
  syncProfileUI();
  loadCurrentQuestion(true);
}

function syncBountyPill() {
  if (!els.bountyPill) return;
  const isBlind = !state.showCnHint;
  els.bountyPill.classList.toggle('hidden', !isBlind);
}

function loadCurrentQuestion(isEncounterStart = false) {
  const word = getCurrentWord();
  const enc = getCurrentEncounter();
  if (!word || !enc) {
    finishRound({ defeated: false });
    return;
  }

  const effMode = getEffectiveMode();
  if (state.difficulty === 'hard') {
    state.showCnHint = false;
  } else if (state.mode === 'mixed') {
    state.showCnHint = !(effMode === 'choice' && (enc.archetype === 'elite' || enc.archetype === 'boss'));
  }

  const rhythmMax = getCurrentRhythmMax();
  state.questionStartedAt = performance.now();
  state.currentWordWrongOnce = false;
  state.currentWordUsedHint = false;
  state.isAnimatingShot = false;
  state.enemyRhythm = rhythmMax;
  state.enemyRhythmPaused = 0;

  if (els.correctionBox) els.correctionBox.classList.add('hidden');
  if (els.promptModeLabel) {
    const prefix = state.mode === 'mixed' ? '混合突击 · ' : '目标情报 / ';
    const modeTag =
      effMode === 'spelling'
        ? '键盘拼写'
        : effMode === 'phonics'
          ? '自然拼读'
          : !state.showCnHint
            ? '盲听选词'
            : '听音选词';
    els.promptModeLabel.textContent = `${prefix}${modeTag}`;
  }
  if (els.promptCn) {
    els.promptCn.textContent = word.zh;
    els.promptCn.classList.toggle('hidden', !state.showCnHint);
  }
  if (els.btnToggleCn) {
    els.btnToggleCn.classList.toggle('active', state.showCnHint);
    const lbl = els.btnToggleCn.querySelector('span');
    if (lbl) lbl.textContent = state.showCnHint ? '隐藏中文' : '看中文';
  }
  syncBountyPill();
  syncPromptFavoriteBtn(word);
  updateActionGuide(word);

  if (els.promptEmoji) els.promptEmoji.textContent = word.emoji || '';
  if (els.promptPhonetic) els.promptPhonetic.textContent = word.phonetic || '';

  const isBoss = enc.enemyType === 'boss';
  if (els.bossBanner) {
    els.bossBanner.classList.toggle('hidden', !isBoss);
  }

  if (stage) {
    if (isEncounterStart) {
      stage.setEncounter({
        enemyType: enc.enemyType,
        enemyArchetype: enc.archetype,
        enemySkin: enc.skin,
        enemyName: enc.name,
        maxHp: enc.maxHp,
        hp: enc.hp,
        combo: state.combo,
        hasShield: state.hasShield,
      });

      if (isBoss) {
        if (state.isBossTrial) {
          stage.playBossPhaseBanner(1, '阶段 Ⅰ · 狂躁前奏');
          setTeacherLine('Boss 试炼开启！倒计时进红区答对可触发双倍削甲完美打断！');
        } else {
          setTeacherLine(pickRandom(BOSS_LINES?.intro) || 'DJ 墨水大魔王登场！红区反击可双倍削甲！');
        }
        audio.playSfx('low_health');
      } else if (enc.archetype === 'elite') {
        setTeacherLine(`双盾精英怪登场（${enc.maxHp} 格护甲）！红区反击可直接触发双倍破甲！`);
      } else if (enc.archetype === 'raider') {
        setTeacherLine('疾风突袭怪高速逼近！抓紧时间，红区反击收益翻倍！');
      } else if (state.wordIndex === 0) {
        setTeacherLine(
          !state.showCnHint
            ? '硬核盲听模式开启：隐藏中文答对额外 +50% 经验与星币！'
            : '听好发音，瞄准正确的单词发射彩墨水枪吧！'
        );
      }
    } else {
      stage.setCombo(state.combo);
      stage.setShield(state.hasShield);
    }
    stage.setEnemyRhythm(state.enemyRhythm, rhythmMax, state.enemyRhythmPaused);
  }

  updateBattleHUD();
  renderActionZone(word);

  // 常规题目默认静默，由玩家主动点「听发音」或按空格读词；仅盲听（隐藏中文）模式自动读 1 次
  if (!state.showCnHint) {
    scheduleTimer(() => {
      if (state.screen === 'battle' && getCurrentWord()?.id === word.id) {
        speakWordWithFeedback(word.en, els.btnReplayAudio);
      }
    }, 320);
  }

  if (state.eyeRestPending && !state.isAnimatingShot) {
    showEyeRestModal();
  }
}

function syncPromptFavoriteBtn(word) {
  if (!els.btnToggleFav || !word) return;
  const faved = isFavorite(word.id);
  els.btnToggleFav.classList.toggle('active', faved);
  els.btnToggleFav.textContent = '';
  els.btnToggleFav.appendChild(createSvgIcon(faved ? 'star' : 'star-empty', 'ui-ico-sm'));
  const span = document.createElement('span');
  span.textContent = faved ? '已收藏' : '收藏';
  els.btnToggleFav.appendChild(span);
}

function syncEnemyHpBar(hp, hpTrail, maxHp) {
  const safeMax = Math.max(1, maxHp);
  const fillPct = Math.max(0, Math.min(100, (hp / safeMax) * 100));
  const trailPct = Math.max(fillPct, Math.min(100, (hpTrail / safeMax) * 100));

  if (els.enemyHpFill) els.enemyHpFill.style.width = `${fillPct}%`;
  if (els.enemyHpTrail) els.enemyHpTrail.style.width = `${trailPct}%`;
  if (els.enemyHpText) els.enemyHpText.textContent = `${hp}/${safeMax}`;
}

function syncEnemyRhythmVisuals(rhythmMax, isBoss) {
  const isUrgent = state.enemyRhythm < rhythmMax * 0.35 && state.enemyRhythmPaused <= 0;
  if (els.enemyRhythmTime && els.enemyRhythmBox) {
    els.enemyRhythmTime.textContent = `${state.enemyRhythm.toFixed(1)}s`;
    els.enemyRhythmBox.classList.toggle('is-urgent', isUrgent);
  }
  const chargePct = Math.max(0, Math.min(100, Math.round((1 - state.enemyRhythm / Math.max(0.5, rhythmMax)) * 100)));
  if (els.enemyRhythmBarFill) {
    els.enemyRhythmBarFill.style.width = `${chargePct}%`;
    els.enemyRhythmBarFill.classList.toggle('is-urgent', isUrgent);
  }
  if (els.enemyRhythmState) {
    els.enemyRhythmState.classList.toggle('is-urgent', isUrgent);
    els.enemyRhythmState.textContent =
      state.enemyRhythmPaused > 0
        ? `冻结 ${state.enemyRhythmPaused.toFixed(0)}s`
        : isUrgent
          ? '快反击 COUNTER!'
          : isBoss
            ? '大招蓄力'
            : '蓄力中';
  }
}

function updateBattleHUD() {
  const totalEnc = getTotalEncounters();
  const curEnc = getCurrentEncounterNumber();
  const enc = getCurrentEncounter();
  const isBoss = isCurrentBoss();
  const rhythmMax = getCurrentRhythmMax();
  const diff = getDifficultyConfig();
  const weapon = getArsenal().weapon;

  if (state.isBossTrial && els.battleUnitLabel) {
    els.battleUnitLabel.textContent = `Boss 试炼 / 阶段 ${romanPhase(state.bossPhase)} · ${diff.label} · 护甲 ${state.bossHp} 层`;
  }

  if (els.battleProgressText) {
    if (state.isBossTrial) {
      els.battleProgressText.textContent = `阶段 ${romanPhase(state.bossPhase)} · 护甲 ${state.bossHp}/${state.bossMaxHp}`;
    } else if (enc && enc.maxHp > 1) {
      els.battleProgressText.textContent = `波次 ${curEnc}/${totalEnc} · 护甲 ${enc.hp}/${enc.maxHp}`;
    } else {
      els.battleProgressText.textContent = `波次 ${curEnc}/${totalEnc} · ${diff.label}`;
    }
  }

  // 我方 HUD
  if (els.heroHpFill) {
    const heroPct = Math.max(0, Math.min(100, (state.heroHp / state.heroMaxHp) * 100));
    els.heroHpFill.style.width = `${heroPct}%`;
  }
  if (els.hudHeroCard) {
    els.hudHeroCard.classList.toggle('is-low-hp', state.heroHp > 0 && state.heroHp <= state.heroMaxHp * 0.3);
  }
  if (els.heroHpText) {
    els.heroHpText.textContent = `HP ${state.heroHp}/${state.heroMaxHp}`;
  }
  if (els.heroWeaponBadge && weapon) {
    els.heroWeaponBadge.textContent = weapon.fxTag || weapon.name;
  }
  if (els.shieldStatus) {
    els.shieldStatus.textContent = state.hasShield ? '护盾 ON' : '护盾 00';
    els.shieldStatus.classList.toggle('active', state.hasShield);
  }

  // 敌方 HUD
  if (els.enemyHudName) {
    if (state.isBossTrial) {
      const bossProf = BOSS_PROFILES[state.selectedBossSkin] || BOSS_PROFILES.boss_dj;
      els.enemyHudName.textContent = `${bossProf.name} · 阶段 ${romanPhase(state.bossPhase)}`;
    } else {
      els.enemyHudName.textContent = enc?.name || '街头涂鸦小恶魔';
    }
  }
  const hpState = stage
    ? stage.getHpState()
    : {
        hp: enc ? enc.hp : 1,
        hpTrail: enc ? enc.hp : 1,
        maxHp: enc ? enc.maxHp : 1,
      };
  syncEnemyHpBar(hpState.hp, hpState.hpTrail, hpState.maxHp);

  // 舞台底边胶囊
  if (els.stageRoundPill) {
    if (state.isBossTrial) {
      els.stageRoundPill.textContent = `Boss 试炼 (${diff.label}) · 命中 ${state.roundHitsCount} · 完美打断 ${state.interrupts} · 待巩固 ${state.roundWrongWords.length}`;
    } else {
      els.stageRoundPill.textContent = `第 ${state.wordIndex + 1}/${state.roundWords.length} 词 (${diff.label}) · 反击打断 ${state.interrupts} · 待巩固 ${state.roundWrongWords.length}`;
    }
  }

  // 敌方节奏倒计时框与蓄力条
  syncEnemyRhythmVisuals(rhythmMax, isBoss);

  // 右栏连击与能量块
  if (els.comboBadge) {
    const isFever = state.combo >= 3;
    els.comboBadge.classList.toggle('active', state.combo >= 1);
    els.comboBadge.classList.toggle('rainbow-fever', isFever);
    els.comboBadge.textContent = isFever
      ? `连续命中 ${String(state.combo).padStart(2, '0')} · 狂热回血`
      : `连续命中 ${String(state.combo).padStart(2, '0')}`;
  }

  if (els.energyText) {
    els.energyText.textContent = `${state.ultCharge}/3`;
  }
  if (els.battleStarSlots) {
    els.battleStarSlots.querySelectorAll('.energy-cell').forEach((cell, idx) => {
      cell.classList.toggle('filled', idx < state.ultCharge);
    });
  }

  // Q/E/R 技能槽状态
  if (els.skillQ) {
    els.skillQ.disabled = state.isAnimatingShot || state.ultCharge < 1 || state.hasShield;
  }
  if (els.skillE) {
    els.skillE.disabled = state.isAnimatingShot || state.ultCharge < 1;
  }
  if (els.skillR) {
    els.skillR.disabled = state.isAnimatingShot || state.ultCharge < 3;
  }
}

function setTeacherLine(text) {
  if (els.teacherLine) {
    els.teacherLine.textContent = text;
  }
}

function updateActionGuide(word) {
  if (!els.actionGuide || !word) return;
  const effMode = getEffectiveMode();
  if (effMode === 'spelling') {
    els.actionGuide.textContent = state.showCnHint
      ? `拼写出「${word.zh}」对应的英文单词开火`
      : '听发音用键盘拼写出英文单词开火';
  } else if (effMode === 'phonics') {
    els.actionGuide.textContent = state.showCnHint
      ? `按顺序拼出「${word.zh}」音节块开火`
      : '听发音按顺序装填音节积木开火';
  } else {
    els.actionGuide.textContent = state.showCnHint
      ? `选出「${word.zh}」对应的英文单词开火`
      : '盲听挑战！选出听到的英文单词 (+50% 赏金)';
  }
}

/* =========================================================
   下区作答渲染（选词 / 自然拼读 / 键盘拼写）
   ========================================================= */

function renderActionZone(word) {
  const effMode = getEffectiveMode();
  const isPhonics = effMode === 'phonics';
  const isSpelling = effMode === 'spelling';
  const isChoice = !isPhonics && !isSpelling;

  if (els.choiceArea) els.choiceArea.classList.toggle('hidden', !isChoice);
  if (els.phonicsArea) els.phonicsArea.classList.toggle('hidden', !isPhonics);
  if (els.spellingArea) els.spellingArea.classList.toggle('hidden', !isSpelling);

  if (isSpelling) {
    setupSpellingRound(word);
  } else if (isPhonics) {
    setupPhonicsRound(word);
  } else {
    setupChoiceRound(word);
  }
}

function buildChoiceOptions(targetWord) {
  const diff = getDifficultyConfig();
  const desiredCount = state.difficulty !== 'easy' || state.wordIndex >= 2 ? 4 : 3;
  const targetEn = String(targetWord.en || '').toLowerCase();
  const seenEn = new Set([targetEn]);

  const candidates = ALL_WORDS.filter((w) => w.id !== targetWord.id);
  const scored = candidates.map((w) => {
    const en = String(w.en || '').toLowerCase();
    let score = Math.random() * 1.4;
    if (w.unitId === targetWord.unitId) score += diff.smartDistractor ? 1.5 : 4.0;
    if (diff.smartDistractor) {
      if (en[0] && targetEn[0] && en[0] === targetEn[0]) score += 3.0;
      if (Math.abs(en.length - targetEn.length) <= 1) score += 2.0;
    }
    return { w, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const distractors = [];
  for (const item of scored) {
    if (distractors.length >= desiredCount - 1) break;
    const key = String(item.w.en || '').toLowerCase();
    if (!seenEn.has(key)) {
      seenEn.add(key);
      distractors.push(item.w);
    }
  }

  return shuffleArray([targetWord, ...distractors]);
}

function setupChoiceRound(word) {
  if (!els.choiceArea) return;
  const options = buildChoiceOptions(word);
  state.currentOptions = options;

  els.choiceArea.textContent = '';
  els.choiceArea.classList.toggle('cols-3', options.length === 3);

  options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-card';
    btn.dataset.wordId = opt.id;
    btn.dataset.index = String(idx);

    const keyHint = document.createElement('span');
    keyHint.className = 'choice-key';
    keyHint.textContent = String(idx + 1);

    const wordSpan = document.createElement('span');
    wordSpan.className = 'choice-word';
    wordSpan.textContent = opt.en;

    const sylSpan = document.createElement('span');
    sylSpan.className = 'choice-syllables';
    sylSpan.textContent =
      Array.isArray(opt.syllables) && opt.syllables.length > 1
        ? opt.syllables.join(' · ')
        : opt.phonetic || '';

    btn.append(keyHint, wordSpan, sylSpan);
    btn.addEventListener('click', () => handleChoiceClick(opt, btn));
    els.choiceArea.appendChild(btn);
  });
}

function handleChoiceClick(selectedWord, btnEl) {
  if (state.isAnimatingShot || state.screen !== 'battle') return;
  const target = getCurrentWord();
  if (!target || btnEl.disabled) return;

  audio.unlock();

  if (selectedWord.id === target.id) {
    btnEl.classList.add('is-correct');
    triggerCorrectShot(target);
  } else {
    btnEl.classList.add('is-wrong');
    btnEl.disabled = true;
    triggerWrongFeedback(target);
  }
}

function getTargetSyllables(word) {
  if (Array.isArray(word.syllables) && word.syllables.length > 0) {
    return word.syllables;
  }
  const clean = word.en.replace(/\s+/g, '');
  if (clean.length <= 2) return [clean];
  const mid = Math.ceil(clean.length / 2);
  return [clean.slice(0, mid), clean.slice(mid)];
}

function setupPhonicsRound(word) {
  const needed = getTargetSyllables(word);
  const neededSet = new Set(needed.map((s) => s.toLowerCase()));

  const unit = UNITS.find((u) => u.id === word.unitId);
  const candidateDistractors = [];
  if (unit) {
    for (const w of unit.words) {
      if (w.id === word.id || !Array.isArray(w.syllables)) continue;
      for (const s of w.syllables) {
        if (!neededSet.has(s.toLowerCase()) && !candidateDistractors.includes(s)) {
          candidateDistractors.push(s);
        }
      }
    }
  }
  for (const s of PHONICS_DISTRACTORS) {
    if (!neededSet.has(s.toLowerCase()) && !candidateDistractors.includes(s)) {
      candidateDistractors.push(s);
    }
  }

  const targetTotalTiles = Math.min(6, Math.max(4, needed.length + 2));
  const extraCount = Math.max(1, targetTotalTiles - needed.length);
  const extras = shuffleArray(candidateDistractors).slice(0, extraCount);

  const rawTiles = [...needed, ...extras];
  const shuffled = shuffleArray(
    rawTiles.map((text, idx) => ({
      id: `tile-${idx}-${text}`,
      text,
      used: false,
      colorClass: `tile-c${idx % 6}`,
    }))
  );

  state.phonicsTiles = shuffled;
  state.phonicsSlots = [];
  renderPhonicsBoard();
}

function renderPhonicsBoard() {
  const word = getCurrentWord();
  if (!word || !els.phonicsSlots || !els.phonicsTiles) return;
  const needed = getTargetSyllables(word);

  els.phonicsSlots.textContent = '';
  for (let i = 0; i < needed.length; i++) {
    const slot = document.createElement('div');
    const tileId = state.phonicsSlots[i];
    const tile = tileId ? state.phonicsTiles.find((t) => t.id === tileId) : null;
    slot.className = `phonics-slot ${tile ? 'filled' : ''}`;
    slot.textContent = tile ? tile.text : '?';
    els.phonicsSlots.appendChild(slot);
  }

  els.phonicsTiles.textContent = '';
  state.phonicsTiles.forEach((tile) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `phonics-tile ${tile.colorClass} ${tile.used ? 'used' : ''}`;
    btn.textContent = tile.text;
    btn.disabled = tile.used || state.isAnimatingShot;
    btn.addEventListener('click', () => handlePhonicsTileClick(tile.id));
    els.phonicsTiles.appendChild(btn);
  });
}

function handlePhonicsTileClick(tileId) {
  if (state.isAnimatingShot || state.screen !== 'battle') return;
  const word = getCurrentWord();
  if (!word) return;
  const needed = getTargetSyllables(word);
  if (state.phonicsSlots.length >= needed.length) return;

  const tile = state.phonicsTiles.find((t) => t.id === tileId);
  if (!tile || tile.used) return;

  audio.unlock();
  audio.playSfx('type');

  tile.used = true;
  state.phonicsSlots.push(tile.id);
  renderPhonicsBoard();

  if (state.phonicsSlots.length === needed.length) {
    const built = state.phonicsSlots
      .map((id) => state.phonicsTiles.find((t) => t.id === id)?.text || '')
      .join('');
    const expected = needed.join('');

    if (built.toLowerCase() === expected.toLowerCase()) {
      triggerCorrectShot(word);
    } else {
      triggerWrongFeedback(word);
      scheduleTimer(() => {
        if (state.screen === 'battle' && getCurrentWord()?.id === word.id) {
          clearPhonicsSlots(false);
        }
      }, 480);
    }
  }
}

function undoPhonicsSlot() {
  if (state.isAnimatingShot || state.phonicsSlots.length === 0) return;
  audio.unlock();
  audio.playSfx('click');
  const lastId = state.phonicsSlots.pop();
  const tile = state.phonicsTiles.find((t) => t.id === lastId);
  if (tile) tile.used = false;
  renderPhonicsBoard();
}

function clearPhonicsSlots(playSound = true) {
  if (state.isAnimatingShot) return;
  if (playSound) {
    audio.unlock();
    audio.playSfx('reload');
  }
  state.phonicsSlots = [];
  state.phonicsTiles.forEach((t) => {
    t.used = false;
  });
  renderPhonicsBoard();
}

/* ---------- 键盘拼写模式 ---------- */

function setupSpellingRound(word) {
  state.spellingHintedIndices = new Set();
  if (els.spellingInput) {
    els.spellingInput.value = '';
    els.spellingInput.disabled = false;
  }
  if (els.btnSpellingFire) {
    els.btnSpellingFire.disabled = false;
  }
  renderSpellingSlots(word, '');
  requestAnimationFrame(() => {
    if (state.screen === 'battle' && getEffectiveMode() === 'spelling' && els.spellingInput) {
      els.spellingInput.focus();
    }
  });
}

function renderSpellingSlots(word, typedRaw) {
  if (!els.spellingSlots || !word) return;
  els.spellingSlots.textContent = '';

  const targetFull = String(word.en || '');
  const typedClean = String(typedRaw || '').replace(/\s+/g, '');
  let letterIdx = 0;

  for (let i = 0; i < targetFull.length; i++) {
    const ch = targetFull[i];
    if (/\s/.test(ch)) {
      const gap = document.createElement('div');
      gap.className = 'spelling-space-gap';
      els.spellingSlots.appendChild(gap);
      continue;
    }

    const slot = document.createElement('div');
    const typedChar = typedClean[letterIdx];
    const isHinted = state.spellingHintedIndices.has(letterIdx);
    slot.className = 'spelling-slot';

    if (typedChar !== undefined) {
      slot.textContent = typedChar;
      if (typedChar.toLowerCase() === ch.toLowerCase()) {
        slot.classList.add('is-match');
        if (isHinted) slot.classList.add('is-hinted');
      } else {
        slot.classList.add('is-mismatch');
      }
    } else {
      slot.textContent = '';
    }

    els.spellingSlots.appendChild(slot);
    letterIdx += 1;
  }
}

function submitSpellingAnswer() {
  if (state.isAnimatingShot || state.screen !== 'battle' || getEffectiveMode() !== 'spelling') return;
  const word = getCurrentWord();
  if (!word || !els.spellingInput) return;

  const typedClean = els.spellingInput.value.trim().toLowerCase().replace(/\s+/g, '');
  const targetClean = String(word.en || '').trim().toLowerCase().replace(/\s+/g, '');

  audio.unlock();
  if (!typedClean) {
    els.spellingInput.focus();
    setTeacherLine('先在输入框拼写出英文单词再开火哦！');
    return;
  }

  if (typedClean === targetClean) {
    triggerCorrectShot(word);
  } else {
    triggerWrongFeedback(word);
    els.spellingInput.focus();
    els.spellingInput.select();
  }
}

/* =========================================================
   命中 & 错词反馈演出 + RPG 经验星币实时发放
   ========================================================= */

function triggerCorrectShot(word, isRainbowUlt = false) {
  if (state.isAnimatingShot) return;
  state.isAnimatingShot = true;

  document
    .querySelectorAll('.choice-card, .phonics-tile, .skill-slot, #btn-spelling-fire')
    .forEach((el) => {
      el.disabled = true;
    });
  if (els.spellingInput) els.spellingInput.disabled = true;

  const elapsedSec = (performance.now() - state.questionStartedAt) / 1000;
  let outcome = 'correct';
  if (state.currentWordUsedHint) {
    outcome = 'hint';
  } else if (elapsedSec <= 3.5 && !state.currentWordWrongOnce) {
    outcome = 'fast';
  }

  if (!state.currentWordWrongOnce) {
    recordReview(word.id, outcome);
  }

  state.combo += 1;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  state.roundHitsCount += 1;
  if (!isRainbowUlt) {
    state.ultCharge = Math.min(3, state.ultCharge + 1);
  }

  const enc = getCurrentEncounter();
  const isBoss = enc?.enemyType === 'boss';
  const rhythmMax = getCurrentRhythmMax();
  const isInterrupt =
    state.enemyRhythm < rhythmMax * 0.35 &&
    state.enemyRhythmPaused <= 0;

  if (isInterrupt) {
    state.interrupts += 1;
    state.ultCharge = Math.min(3, state.ultCharge + 1);
  }

  let nextHp = 0;
  let encounterDefeated = true;
  if (enc) {
    const damage = isInterrupt || isRainbowUlt ? 2 : 1;
    enc.hp = Math.max(0, enc.hp - damage);
    nextHp = enc.hp;
    encounterDefeated = enc.hp <= 0;
    if (isBoss) {
      state.bossHp = enc.hp;
    }

    if (state.isBossTrial && state.bossHp > 0) {
      const diff = getDifficultyConfig();
      const hpRatio = state.bossHp / Math.max(1, state.bossMaxHp);
      const nextPhase = hpRatio <= 0.34 ? 3 : hpRatio <= 0.67 ? 2 : 1;
      if (nextPhase > state.bossPhase) {
        state.bossPhase = nextPhase;
        const nextDur = nextPhase === 2 ? diff.bossP2 : diff.bossP3;
        const phaseTitle = nextPhase === 2 ? `暴走加速 (${nextDur}s)` : `终极狂热 (${nextDur}s)`;
        if (stage) {
          stage.playBossPhaseBanner(newPhaseOrValue(nextPhase), phaseTitle);
        }
      }
    }
  }

  // 3 连击狂热回血 (+15 HP)
  let healedAmount = 0;
  if (state.combo > 0 && state.combo % 3 === 0 && state.heroHp < state.heroMaxHp) {
    healedAmount = Math.min(15, state.heroMaxHp - state.heroHp);
    state.heroHp += healedAmount;
    if (state.heroHp > state.heroMaxHp * 0.3) {
      state.lowHpAlerted = false;
    }
    if (stage) {
      stage.setHeroHp(state.heroHp, state.heroMaxHp);
      stage.playHeroHeal(healedAmount);
    }
  }

  // 水枪 + 难度 + 盲听 + 完美打断赏金实时结算 XP & 彩墨星币
  const weapon = getArsenal().weapon;
  const diff = getDifficultyConfig();
  const isBlindBounty = !state.showCnHint;
  const blindMult = isBlindBounty ? 1.5 : 1.0;
  const counterMult = isInterrupt ? 1.4 : 1.0;
  const killBonusCoin = encounterDefeated && enc ? enc.coinBonus || 0 : 0;

  const baseXp = 10 + (state.combo >= 2 ? state.combo * 2 : 0) + (isBoss ? 8 : 0) + (isInterrupt ? 6 : 0);
  const baseCoins = 5 + (state.combo >= 3 ? 3 : 0) + (isBoss ? 5 : 0) + (isInterrupt ? 4 : 0) + killBonusCoin;
  const gainXp = Math.max(1, Math.round(baseXp * (weapon?.xpMult || 1) * diff.rewardMult * blindMult * counterMult));
  const gainCoins = Math.max(1, Math.round(baseCoins * (weapon?.coinMult || 1) * diff.rewardMult * blindMult * counterMult));

  const rewardRes = addReward({ xp: gainXp, coins: gainCoins });
  state.roundXpEarned += gainXp;
  state.roundCoinsEarned += gainCoins;
  if (rewardRes.leveledUp) {
    state.roundLeveledUp = true;
  }

  syncProfileUI();
  updateBattleHUD();
  audio.playBubbleLaunch(weapon?.id || 'classic');

  if (isInterrupt) {
    setTeacherLine('COUNTER! 红区完美反击打断！双倍削甲并额外 +1 能量！');
  } else if (healedAmount > 0) {
    setTeacherLine(`3 连击狂热回血 +${healedAmount} HP！${isBlindBounty ? '盲听 +50% 赏金到手！' : '继续保持！'}`);
  } else if (isBoss) {
    if (nextHp <= 0) {
      setTeacherLine(pickRandom(BOSS_LINES?.victory) || '暴击击破！DJ 墨水大魔王已被彩墨洗礼！');
    } else {
      setTeacherLine(pickRandom(BOSS_LINES?.deflate) || '精准命中 Boss！继续稳住连击压制它！');
    }
  } else if (rewardRes.leveledUp) {
    setTeacherLine(`特工升级 Lv.${String(rewardRes.level).padStart(2, '0')}！彩墨火力全开！`);
  } else if (isBlindBounty) {
    setTeacherLine(`盲听命中！+50% 经验与星币赏金 (+${gainCoins} 星币)！`);
  } else {
    setTeacherLine(pickRandom(PRAISE_LINES) || '太帅了，一发命中！');
  }

  scheduleTimer(() => {
    if (state.screen !== 'battle') return;
    audio.playSfx('impact');
    audio.playComboNote(state.combo);
    if (isRainbowUlt || isInterrupt) {
      audio.playVoice('skill');
    } else if (state.combo === 3 || state.combo === 5) {
      audio.playVoice('praise_2');
    }
  }, 240);

  const advanceNext = () => {
    scheduleTimer(() => {
      if (state.screen !== 'battle') return;
      state.wordIndex += 1;
      if (encounterDefeated) {
        state.encounterIndex += 1;
      }
      if (state.encounterIndex >= state.encounters.length || state.wordIndex >= state.roundWords.length) {
        finishRound({ defeated: false });
      } else {
        loadCurrentQuestion(encounterDefeated);
      }
    }, 220);
  };

  if (stage) {
    stage.playHitSequence(
      {
        combo: state.combo,
        newHp: nextHp,
        isRainbowUlt,
        isInterrupt,
        label: isBlindBounty && !isInterrupt ? '盲听 +50% 赏金!' : '',
      },
      advanceNext
    );
  } else {
    scheduleTimer(advanceNext, 420);
  }
}

function newPhaseOrValue(p) {
  return p;
}

function triggerWrongFeedback(word) {
  const weapon = getArsenal().weapon;
  const diff = getDifficultyConfig();
  audio.playBubbleLaunch(weapon?.id || 'classic');

  const resEntry = state.roundResults.get(word.id);
  if (resEntry) {
    resEntry.firstTryRight = false;
    resEntry.wrongAttempts += 1;
  }

  if (!state.currentWordWrongOnce) {
    state.currentWordWrongOnce = true;
    recordReview(word.id, 'wrong');
    if (!state.roundWrongWords.some((w) => w.id === word.id)) {
      state.roundWrongWords.push(word);
    }
  }

  let shielded = false;
  if (state.hasShield) {
    state.hasShield = false;
    shielded = true;
    if (stage) stage.setShield(false);
    setTeacherLine('橡皮护盾挡住失误！连击数保住了，看清高亮字母再射一发！');
  } else {
    state.combo = 0;
    state.heroHp = Math.max(0, state.heroHp - diff.wrongDmg);
    if (state.heroHp > 0 && state.heroHp <= state.heroMaxHp * 0.3 && !state.lowHpAlerted) {
      state.lowHpAlerted = true;
      audio.playSfx('low_health');
    }
    if (stage) stage.setHeroHp(state.heroHp, state.heroMaxHp);
    setTeacherLine(pickRandom(ENCOURAGE_LINES) || '差一点点，看下方易混提醒再听一遍发音！');
  }

  updateBattleHUD();
  showCorrectionHighlight(word);

  scheduleTimer(() => {
    if (state.screen !== 'battle') return;
    audio.playBubbleBounce();
    audio.playSfx(shielded ? 'shield' : 'error');
    audio.speakWord(word.en);
  }, 190);

  if (!shielded) {
    scheduleTimer(() => {
      if (state.screen === 'battle') {
        audio.playVoice(Math.random() < 0.5 ? 'encourage_1' : 'encourage_2');
      }
    }, 1050);
  }

  if (stage) {
    stage.setCombo(state.combo);
    stage.playBounceSequence({ shielded });
  }

  if (state.heroHp <= 0) {
    state.isAnimatingShot = true;
    scheduleTimer(() => {
      if (state.screen === 'battle') {
        finishRound({ defeated: true });
      }
    }, 480);
  }
}

function showCorrectionHighlight(word) {
  if (!els.correctionBox || !els.correctionWord || !els.correctionCn) return;
  els.correctionBox.classList.remove('hidden');
  els.correctionWord.textContent = '';

  const full = String(word.en || '');
  const tricky = String(word.tricky || '');
  const lowerFull = full.toLowerCase();
  const lowerTricky = tricky.toLowerCase();
  const idx = tricky ? lowerFull.indexOf(lowerTricky) : -1;

  if (idx >= 0) {
    const before = full.slice(0, idx);
    const match = full.slice(idx, idx + tricky.length);
    const after = full.slice(idx + tricky.length);
    if (before) els.correctionWord.appendChild(document.createTextNode(before));
    const span = document.createElement('span');
    span.className = 'tricky-highlight';
    span.textContent = match;
    els.correctionWord.appendChild(span);
    if (after) els.correctionWord.appendChild(document.createTextNode(after));
  } else {
    els.correctionWord.textContent = full;
  }

  els.correctionCn.textContent = `(${word.zh})`;
}

/* =========================================================
   Q / E / R 客户端技能系统
   ========================================================= */

function normalizeSkillKind(kind) {
  const k = String(kind || '').toLowerCase();
  if (k === 'q' || k === 'shield') return 'shield';
  if (k === 'e' || k === 'magnifier') return 'magnifier';
  if (k === 'r' || k === 'rainbow') return 'rainbow';
  return '';
}

function handleSkill(rawKind) {
  if (state.isAnimatingShot || state.screen !== 'battle') return;
  const kind = normalizeSkillKind(rawKind);
  const word = getCurrentWord();
  if (!kind || !word) return;

  if (kind === 'shield') {
    if (state.ultCharge < 1 || state.hasShield) return;
    audio.unlock();
    state.ultCharge -= 1;
    state.hasShield = true;
    if (stage) {
      stage.setShield(true);
      stage.playShieldCast();
    }
    audio.playSfx('shield');
    audio.playVoice('skill');
    setTeacherLine('[Q] 橡皮护盾已展开！全息护盾可抵消下一次失误或偷袭！');
    updateBattleHUD();
    return;
  }

  if (kind === 'magnifier') {
    if (state.ultCharge < 1) return;
    audio.unlock();
    state.ultCharge -= 1;
    state.currentWordUsedHint = true;
    state.enemyRhythmPaused = Math.max(state.enemyRhythmPaused, 2.0);
    audio.playSfx('support');
    audio.speakWord(word.en);
    if (stage) {
      stage.pauseBoss(2.0);
      stage.playScanLock();
    }

    const effMode = getEffectiveMode();
    if (effMode === 'choice') {
      const wrongBtns = Array.from(els.choiceArea.querySelectorAll('.choice-card')).filter(
        (btn) => !btn.disabled && btn.dataset.wordId !== word.id
      );
      if (wrongBtns.length > 0) {
        const pick = wrongBtns[Math.floor(Math.random() * wrongBtns.length)];
        pick.disabled = true;
        pick.classList.add('eliminated');
      }
      setTeacherLine('[E] 弱点锁定！已排除一个干扰选项并稳住敌方节奏 2 秒！');
    } else if (effMode === 'phonics') {
      const needed = getTargetSyllables(word);
      let prefixLen = 0;
      while (
        prefixLen < state.phonicsSlots.length &&
        prefixLen < needed.length &&
        state.phonicsTiles.find((t) => t.id === state.phonicsSlots[prefixLen])?.text.toLowerCase() ===
          needed[prefixLen].toLowerCase()
      ) {
        prefixLen += 1;
      }
      while (state.phonicsSlots.length > prefixLen) {
        const popped = state.phonicsSlots.pop();
        const t = state.phonicsTiles.find((item) => item.id === popped);
        if (t) t.used = false;
      }
      const nextText = needed[prefixLen];
      const nextTile = state.phonicsTiles.find(
        (t) => !t.used && t.text.toLowerCase() === nextText.toLowerCase()
      );
      if (nextTile) {
        nextTile.used = true;
        state.phonicsSlots.push(nextTile.id);
      }
      renderPhonicsBoard();
      setTeacherLine(`[E] 弱点锁定！已自动装填音节块「${nextText}」！`);

      if (state.phonicsSlots.length === needed.length) {
        const built = state.phonicsSlots
          .map((id) => state.phonicsTiles.find((t) => t.id === id)?.text || '')
          .join('');
        if (built.toLowerCase() === needed.join('').toLowerCase()) {
          updateBattleHUD();
          triggerCorrectShot(word);
          return;
        }
      }
    } else if (effMode === 'spelling' && els.spellingInput) {
      const targetClean = String(word.en || '').replace(/\s+/g, '');
      const currentClean = els.spellingInput.value.replace(/\s+/g, '');
      let prefixLen = 0;
      while (
        prefixLen < currentClean.length &&
        prefixLen < targetClean.length &&
        currentClean[prefixLen].toLowerCase() === targetClean[prefixLen].toLowerCase()
      ) {
        prefixLen += 1;
      }
      const nextClean = targetClean.slice(0, Math.min(targetClean.length, prefixLen + 1));
      state.spellingHintedIndices.add(prefixLen);
      els.spellingInput.value = nextClean;
      renderSpellingSlots(word, nextClean);
      setTeacherLine(`[E] 弱点锁定！已自动填出第 ${prefixLen + 1} 位字母「${targetClean[prefixLen] || ''}」！`);

      if (nextClean.toLowerCase() === targetClean.toLowerCase()) {
        updateBattleHUD();
        triggerCorrectShot(word);
        return;
      }
      els.spellingInput.focus();
    }

    updateBattleHUD();
    return;
  }

  if (kind === 'rainbow') {
    if (state.ultCharge < 3) return;
    audio.unlock();
    state.ultCharge = 0;
    state.currentWordUsedHint = true;
    updateBattleHUD();
    triggerCorrectShot(word, true);
  }
}

/* =========================================================
   结算战报 (#screen-result)
   ========================================================= */

function finishRound({ defeated = false } = {}) {
  clearPendingTimers();
  state.isAnimatingShot = false;
  state.lastDefeated = Boolean(defeated);
  flushDailySeconds();

  const entries = Array.from(state.roundResults.values());
  const total = entries.length;
  const firstRightCount = entries.filter((e) => e.firstTryRight).length;
  const accuracy = total > 0 ? Math.round((firstRightCount / total) * 100) : 100;

  let stars = defeated ? 0 : 1;
  if (!defeated) {
    if (accuracy >= 90) stars = 3;
    else if (accuracy >= 70) stars = 2;
  }

  const sessionStats = recordSessionResult({ wordsCount: state.roundHitsCount || total });

  const unit = state.unitId ? UNITS.find((u) => u.id === state.unitId) : null;
  let unlockedSticker = null;
  if (!defeated && unit && !state.isWrongOnlyMode && !state.isBossTrial) {
    unlockedSticker = unlockSticker(unit.id, stars);
  }

  if (els.resultStars) {
    els.resultStars.textContent = '';
    for (let i = 0; i < 3; i++) {
      const starSvg = createSvgIcon(
        i < stars ? 'star' : 'star-empty',
        'result-star-svg',
        i < stars ? '#FFC312' : '#475569'
      );
      els.resultStars.appendChild(starSvg);
    }
  }

  if (els.resultTitle) {
    if (defeated) {
      els.resultTitle.textContent = '战术撤退 · 重整再战！';
    } else if (state.isBossTrial) {
      els.resultTitle.textContent = `Boss 试炼凯旋！成功击破 ${state.bossMaxHp} 层词汇护甲！`;
    } else {
      els.resultTitle.textContent =
        stars === 3
          ? '完美涂鸦胜利！竞技场已被霓虹彩墨占领！'
          : stars === 2
            ? '行动完成！小鱼水枪越来越精准！'
            : '成功突围！每个错词都已记入特训档案！';
    }
  }
  if (els.resultSubtitle) {
    els.resultSubtitle.textContent = defeated
      ? '已保留本局全部经验与星币，错词已加入特训档案，休整后马上复仇！'
      : state.isBossTrial
        ? `累计完美打断 ${state.interrupts} 次 · 最高连击 ×${state.maxCombo}`
        : unit
          ? `${unit.gradeLabel} ${unit.unitLabel}《${unit.title}》行动结算`
          : `${state.customTitle || 'FSRS 专项错词特训'}结算`;
  }

  if (els.resultGainXp) els.resultGainXp.textContent = `+${state.roundXpEarned} XP`;
  if (els.resultGainCoins) els.resultGainCoins.textContent = `+${state.roundCoinsEarned}`;
  if (els.resultLevelupBadge) {
    els.resultLevelupBadge.classList.toggle('hidden', !state.roundLeveledUp);
  }

  if (els.resultStickerCard && els.resultStickerCrest && els.resultStickerName) {
    if (unlockedSticker) {
      els.resultStickerCard.classList.remove('hidden');
      els.resultStickerCrest.textContent = '';
      els.resultStickerCrest.appendChild(
        createSvgIcon('crest', 'ui-ico-lg', unit?.themeColor || '#C6FF00')
      );
      els.resultStickerName.textContent = `${unlockedSticker.name || '单元徽章'} · ${unlockedSticker.desc || '闯关解锁'}`;
    } else {
      els.resultStickerCard.classList.add('hidden');
    }
  }

  if (els.reportUnitName) {
    els.reportUnitName.textContent = state.isBossTrial
      ? `Boss 试炼 (${state.bossTier}词)`
      : unit
        ? `${unit.unitLabel} · ${unit.title}`
        : state.customTitle || '专项错词特训';
  }
  if (els.metricTodayWords) els.metricTodayWords.textContent = String(sessionStats.todayWords);
  if (els.metricAccuracy) els.metricAccuracy.textContent = `${accuracy}%`;
  if (els.metricMaxCombo) els.metricMaxCombo.textContent = `×${state.maxCombo}`;

  if (els.resultWordList) {
    els.resultWordList.textContent = '';
    for (const entry of entries) {
      const li = document.createElement('li');
      li.className = `result-word-item ${entry.firstTryRight ? '' : 'is-need-review'}`;

      const left = document.createElement('div');
      left.className = 'result-word-main';

      const en = document.createElement('span');
      en.className = 'result-word-en';
      en.textContent = entry.word.en;

      const cn = document.createElement('span');
      cn.className = 'result-word-cn';
      cn.textContent = `${entry.word.zh} ${entry.word.phonetic || ''}`;

      left.append(en, cn);

      const right = document.createElement('div');
      right.className = 'result-word-right';

      const tag = document.createElement('span');
      tag.className = 'word-status-tag';
      tag.appendChild(createSvgIcon(entry.firstTryRight ? 'check' : 'seed', 'ui-ico-sm'));
      const tagTxt = document.createElement('span');
      tagTxt.textContent = entry.firstTryRight ? '已攻克' : '待巩固';
      tag.appendChild(tagTxt);

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      const syncResultFav = () => {
        const faved = isFavorite(entry.word.id);
        favBtn.className = `word-fav-btn ${faved ? 'active' : ''}`;
        favBtn.title = faved ? '取消收藏' : '收藏此词';
        favBtn.setAttribute('aria-label', faved ? `取消收藏 ${entry.word.en}` : `收藏 ${entry.word.en}`);
        favBtn.textContent = '';
        favBtn.appendChild(createSvgIcon(faved ? 'star' : 'star-empty', 'ui-ico-sm'));
      };
      syncResultFav();
      favBtn.addEventListener('click', () => {
        audio.unlock();
        audio.playSfx('click');
        toggleFavorite(entry.word.id);
        syncResultFav();
      });

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'word-speak-btn';
      speakBtn.title = `听 ${entry.word.en} 发音`;
      speakBtn.setAttribute('aria-label', `听 ${entry.word.en} 发音`);
      speakBtn.appendChild(createSvgIcon('speaker', 'ui-ico-sm'));
      speakBtn.addEventListener('click', () => {
        speakWordWithFeedback(entry.word.en, speakBtn);
      });

      right.append(tag, favBtn, speakBtn);
      li.append(left, right);
      els.resultWordList.appendChild(li);
    }
  }

  if (els.btnResultRetryWrong) {
    els.btnResultRetryWrong.classList.toggle('hidden', state.roundWrongWords.length === 0);
  }

  switchScreen('result');
  audio.playSfx(defeated ? 'failure' : 'success');
  if (!defeated) {
    scheduleTimer(() => audio.playVoice('victory'), 250);
  }
}

/* =========================================================
   15 分钟护眼休息提醒 & 敌方节奏循环
   ========================================================= */

function showEyeRestModal() {
  if (!els.modalEyeRest) return;
  state.eyeRestPending = false;
  if (state.nextEyeRestAt <= state.dailySeconds) {
    state.nextEyeRestAt =
      (Math.floor(state.dailySeconds / EYE_REST_INTERVAL_SEC) + 1) * EYE_REST_INTERVAL_SEC;
  }

  let remain = 20;
  if (els.eyeRestCountdown) els.eyeRestCountdown.textContent = String(remain);
  if (state.eyeCountdownTimer) clearInterval(state.eyeCountdownTimer);
  state.eyeCountdownTimer = setInterval(() => {
    remain = Math.max(0, remain - 1);
    if (els.eyeRestCountdown) els.eyeRestCountdown.textContent = String(remain);
    if (remain <= 0) {
      clearInterval(state.eyeCountdownTimer);
      state.eyeCountdownTimer = null;
    }
  }, 1000);

  if (stage) stage.pauseBoss(25);
  els.modalEyeRest.classList.remove('hidden');
}

function closeEyeRestModal() {
  if (state.eyeCountdownTimer) {
    clearInterval(state.eyeCountdownTimer);
    state.eyeCountdownTimer = null;
  }
  if (els.modalEyeRest) els.modalEyeRest.classList.add('hidden');
}

function flushDailySeconds() {
  if (state.unsavedSeconds > 0) {
    addDailyPlaySeconds(state.unsavedSeconds);
    state.unsavedSeconds = 0;
  }
}

function startTimers() {
  state.dailySeconds = getDailyPlaySeconds();
  state.nextEyeRestAt =
    (Math.floor(state.dailySeconds / EYE_REST_INTERVAL_SEC) + 1) * EYE_REST_INTERVAL_SEC;
  updateEyeTimersUI();

  // 1 秒护眼统计
  setInterval(() => {
    if (isModalOpen() || document.hidden) return;

    state.dailySeconds += 1;
    state.unsavedSeconds += 1;
    if (state.unsavedSeconds >= 5) {
      flushDailySeconds();
    }
    updateEyeTimersUI();

    if (state.dailySeconds >= state.nextEyeRestAt) {
      state.nextEyeRestAt += EYE_REST_INTERVAL_SEC;
      if (state.isAnimatingShot) {
        state.eyeRestPending = true;
      } else {
        showEyeRestModal();
      }
    }
  }, 1000);

  // 100ms 敌方节奏倒计时
  setInterval(() => {
    if (state.screen !== 'battle' || state.isAnimatingShot || isModalOpen() || document.hidden) return;
    if (!getCurrentWord()) return;

    const dt = 0.1;
    const rhythmMax = getCurrentRhythmMax();
    const diff = getDifficultyConfig();

    if (state.enemyRhythmPaused > 0) {
      state.enemyRhythmPaused = Math.max(0, state.enemyRhythmPaused - dt);
    } else {
      state.enemyRhythm = Math.max(0, state.enemyRhythm - dt);
      if (state.enemyRhythm <= 0) {
        state.enemyRhythm = rhythmMax;
        const shielded = state.hasShield;
        const dmg = shielded ? 0 : diff.enemyDmg;
        if (shielded) {
          state.hasShield = false;
          if (stage) stage.setShield(false);
          setTeacherLine('橡皮护盾展开格挡！敌方弹幕即将撞上护盾！');
        } else {
          state.heroHp = Math.max(0, state.heroHp - dmg);
          if (diff.resetComboOnHit) {
            state.combo = 0;
          }
          if (state.heroHp > 0 && state.heroHp <= state.heroMaxHp * 0.3 && !state.lowHpAlerted) {
            state.lowHpAlerted = true;
            audio.playSfx('low_health');
          }
          setTeacherLine('敌方发射墨弹偷袭！抓紧节奏反击打断它！');
        }

        const willDefeat = state.heroHp <= 0;
        if (willDefeat) {
          state.isAnimatingShot = true;
        }
        audio.playEnemyLaunch();

        const onEnemyImpact = () => {
          if (state.screen !== 'battle') return;
          if (shielded) {
            audio.playSfx('shield');
            setTeacherLine('橡皮护盾成功弹反敌方攻击！');
          } else {
            if (stage) {
              stage.setHeroHp(state.heroHp, state.heroMaxHp);
              stage.setCombo(state.combo);
            }
            audio.playSfx('hurt');
          }
          updateBattleHUD();
          if (willDefeat) {
            scheduleTimer(() => {
              if (state.screen === 'battle') {
                finishRound({ defeated: true });
              }
            }, 420);
          }
        };

        if (stage) {
          stage.playEnemyAttackSequence(
            {
              shielded,
              damage: dmg,
              isBoss: isCurrentBoss(),
              enemySkin: getCurrentEncounter()?.skin,
            },
            onEnemyImpact
          );
        } else {
          onEnemyImpact();
        }
      }
    }

    if (stage) {
      stage.setEnemyRhythm(state.enemyRhythm, rhythmMax, state.enemyRhythmPaused);
    }
    syncEnemyRhythmVisuals(rhythmMax, isCurrentBoss());
  }, 100);

  window.addEventListener('beforeunload', flushDailySeconds);
}

/* =========================================================
   事件绑定与调试契约
   ========================================================= */

function returnToLobby() {
  clearPendingTimers();
  flushDailySeconds();
  state.isAnimatingShot = false;
  switchScreen('home');
  renderHome();
}

function bindEvents() {
  const unlockOnce = () => audio.unlock();
  window.addEventListener('pointerdown', unlockOnce, { once: true });
  window.addEventListener('keydown', unlockOnce, { once: true });

  // 顶部大厅 5 Tab 切换
  document.querySelectorAll('.lobby-tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      switchHomeTab(tabBtn.dataset.tab || 'lobby');
      renderHome();
    });
  });

  // 顶部难度切换 (easy / normal / hard)
  document.querySelectorAll('.difficulty-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      const next = saveSettings({ difficulty: btn.dataset.difficulty });
      state.difficulty = next.difficulty;
      renderHome();
    });
  });

  // 顶部轮次词数切换 (5 / 10 / 15)
  document.querySelectorAll('.round-size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      const next = saveSettings({ roundSize: Number(btn.dataset.roundSize) });
      state.roundSize = next.roundSize;
      renderHome();
    });
  });

  // 大厅模式海报卡切换 (choice / phonics / spelling / mixed)
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      const m = btn.dataset.mode;
      state.mode = m === 'phonics' || m === 'spelling' || m === 'mixed' ? m : 'choice';
      renderHome();
    });
  });

  // 战备水枪靶场试射按钮（重放当前预览中的水枪）
  els.btnArsenalDemo?.addEventListener('click', () => {
    audio.unlock();
    fireArsenalDemo(null, { autoScroll: false });
  });

  // Boss 试炼场：Boss 选择、档位与模式切换
  document.querySelectorAll('.boss-select-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      const skin = btn.dataset.bossSkin;
      state.selectedBossSkin = BOSS_PROFILES[skin] ? skin : 'boss_dj';
      renderHome();
    });
  });

  document.querySelectorAll('.boss-tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      state.bossTier = Number(btn.dataset.bossTier) || 15;
      renderHome();
    });
  });

  document.querySelectorAll('.boss-mode-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      const m = btn.dataset.bossMode;
      state.mode = m === 'phonics' || m === 'spelling' || m === 'mixed' ? m : 'choice';
      renderHome();
    });
  });

  els.btnStartBossTrial?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    startBossTrial(state.bossTier);
  });

  // 大厅 3 张紧凑任务卡联动
  els.cardMissionUnits?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    if (state.semester === 'stickers') state.semester = 'g3s1';
    switchHomeTab('units');
    renderHome();
  });

  els.cardMissionWrong?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    const wrongList = getWrongWords();
    if (wrongList.length > 0) {
      startCustomWrongRound(wrongList, 'FSRS 错词特训');
    } else {
      switchHomeTab('wrong');
      renderHome();
    }
  });

  els.cardMissionStickers?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    state.semester = 'stickers';
    switchHomeTab('units');
    renderHome();
  });

  // 单元远征年级 & 贴纸切换
  document.querySelectorAll('.grade-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      const sem = tab.dataset.semester;
      state.semester = sem === 'g3s2' || sem === 'stickers' ? sem : 'g3s1';
      if (state.semester !== 'stickers') {
        const firstInSem = UNITS.find((u) => u.grade === state.semester);
        if (firstInSem) state.selectedUnitId = firstInSem.id;
      }
      renderHome();
    });
  });

  // 错词与收藏子页签切换
  document.querySelectorAll('.wrong-subtab').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSfx('click');
      const sub = btn.dataset.wrongSubtab;
      state.wrongSubTab = sub === 'favorites' || sub === 'custom' ? sub : 'wrong';
      renderHome();
    });
  });

  // 底部进入彩墨行动主按钮
  els.btnQuickStart?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    const targetUnit = getSelectedUnit();
    if (targetUnit) {
      startUnitRound(targetUnit.id, false);
    }
  });

  // 错词特训 / 收藏特训按钮
  els.btnReviewWrong?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    const wrongList = getWrongWords();
    if (wrongList.length > 0) {
      startCustomWrongRound(wrongList, 'FSRS 错词特训');
    }
  });

  els.btnReviewFav?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    const favList = getFavoriteWords();
    if (favList.length > 0) {
      startCustomWordsRound(favList, '我的收藏词特训');
    }
  });

  // 自定义词表保存 & 开打
  els.btnSaveCustomOnly?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    const res = saveCustomWords(els.customWordsInput?.value || '');
    if (els.customWordsStatus) {
      els.customWordsStatus.textContent = `已保存 ${res.count} 词`;
    }
    renderHome();
  });

  els.btnSaveCustomPlay?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    const res = saveCustomWords(els.customWordsInput?.value || '');
    if (els.customWordsStatus) {
      els.customWordsStatus.textContent = `已保存 ${res.count} 词`;
    }
    if (res.count > 0) {
      startCustomWordsRound(res.words, '自定义词表行动');
    } else {
      audio.playSfx('error');
    }
  });

  // 音效 & BGM 切换
  const handleToggleMute = () => {
    audio.unlock();
    audio.toggleMute();
    syncAudioButtons();
  };
  const handleToggleBgm = () => {
    audio.unlock();
    audio.toggleBgm();
    syncAudioButtons();
  };
  els.btnHomeMute?.addEventListener('click', handleToggleMute);
  els.btnBattleMute?.addEventListener('click', handleToggleMute);
  els.btnHomeBgm?.addEventListener('click', handleToggleBgm);
  els.btnBattleBgm?.addEventListener('click', handleToggleBgm);

  // 护眼弹窗
  els.btnCloseEyeRest?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    closeEyeRestModal();
  });

  // 战斗返回
  els.btnBattleBack?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    returnToLobby();
  });
  els.btnBattleEsc?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    returnToLobby();
  });

  // 听发音
  const handleReplayAudio = () => {
    const word = getCurrentWord();
    if (!word) return;
    speakWordWithFeedback(word.en, els.btnReplayAudio);
    setTeacherLine(`正在朗读：${word.en}（${word.zh}）`);
    state.enemyRhythmPaused = Math.max(state.enemyRhythmPaused, 2.0);
    if (stage) stage.pauseBoss(2.0);
  };
  els.btnReplayAudio?.addEventListener('click', handleReplayAudio);

  // 战斗题干收藏星标
  els.btnToggleFav?.addEventListener('click', () => {
    const word = getCurrentWord();
    if (!word) return;
    audio.unlock();
    audio.playSfx('click');
    toggleFavorite(word.id);
    syncPromptFavoriteBtn(word);
  });

  // 中文显隐开关
  els.btnToggleCn?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    state.showCnHint = !state.showCnHint;
    if (els.promptCn) {
      els.promptCn.classList.toggle('hidden', !state.showCnHint);
    }
    if (els.btnToggleCn) {
      els.btnToggleCn.classList.toggle('active', state.showCnHint);
      const lbl = els.btnToggleCn.querySelector('span');
      if (lbl) lbl.textContent = state.showCnHint ? '隐藏中文' : '看中文';
    }
    syncBountyPill();
    const word = getCurrentWord();
    if (word) updateActionGuide(word);
  });

  els.btnPhonicsUndo?.addEventListener('click', undoPhonicsSlot);
  els.btnPhonicsClear?.addEventListener('click', () => clearPhonicsSlots(true));

  // 键盘拼写模式实时槽位 & 提交
  let prevSpellLen = 0;
  els.spellingInput?.addEventListener('input', () => {
    const word = getCurrentWord();
    if (!word) return;
    const val = els.spellingInput.value || '';
    if (val.length > prevSpellLen) {
      audio.unlock();
      audio.playSfx('type');
    }
    prevSpellLen = val.length;
    renderSpellingSlots(word, val);
  });

  els.spellingInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitSpellingAnswer();
    }
  });

  els.btnSpellingFire?.addEventListener('click', submitSpellingAnswer);

  // Q/E/R 技能槽点击
  [els.skillQ, els.skillE, els.skillR].forEach((btn) => {
    btn?.addEventListener('click', () => {
      handleSkill(btn.dataset.skill || btn.dataset.ult);
    });
  });

  // 结算页按钮
  els.btnResultRetryWrong?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    if (state.roundWrongWords.length > 0) {
      startCustomWrongRound(state.roundWrongWords, '错词巩固特训');
    }
  });

  els.btnResultReplay?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    if (state.isBossTrial) {
      startBossTrial(state.bossTier);
    } else if (state.unitId) {
      startUnitRound(state.unitId, state.isWrongOnlyMode);
    } else if (state.isWrongOnlyMode) {
      startCustomWrongRound(state.roundWords, state.customTitle || '错词特训');
    } else {
      startCustomWordsRound(state.roundWords, state.customTitle || '自定义词表行动');
    }
  });

  els.btnResultHome?.addEventListener('click', () => {
    audio.unlock();
    audio.playSfx('click');
    switchScreen('home');
    renderHome();
  });

  // 键盘快捷键：1-4 选词，Q/E/R 技能，Space 听发音，ESC 返回大厅
  window.addEventListener('keydown', (e) => {
    if (state.screen !== 'battle') return;
    if (isModalOpen()) return;

    const activeEl = document.activeElement;
    const isTypingInput =
      activeEl &&
      (activeEl === els.spellingInput ||
        activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA');

    if (e.key === 'Escape') {
      e.preventDefault();
      audio.unlock();
      audio.playSfx('click');
      returnToLobby();
      return;
    }

    if (isTypingInput) {
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      handleReplayAudio();
      return;
    }

    if (state.isAnimatingShot) return;

    const k = e.key.toLowerCase();
    if (k === 'q' || k === 'e' || k === 'r') {
      e.preventDefault();
      handleSkill(k);
      return;
    }

    if (getEffectiveMode() === 'choice') {
      const num = Number(e.key);
      if (num >= 1 && num <= 4) {
        const idx = num - 1;
        const btn = els.choiceArea?.querySelector(`.choice-card[data-index="${idx}"]`);
        const opt = state.currentOptions[idx];
        if (btn && !btn.disabled && opt) {
          handleChoiceClick(opt, btn);
        }
      }
    }
  });
}

function registerDebugHook() {
  window.__xiaoyuDebug = {
    getState: () => {
      const prof = getProfile();
      const arsenal = getArsenal();
      const enc = getCurrentEncounter();
      const rhythmMax = getCurrentRhythmMax();
      return {
        screen: state.screen,
        activeTab: state.activeTab,
        mode: state.mode,
        effectiveMode: getEffectiveMode(),
        difficulty: state.difficulty,
        semester: state.semester,
        unitId: state.unitId,
        wordIndex: state.wordIndex,
        totalWords: state.roundWords.length,
        encounterIndex: getCurrentEncounterNumber(),
        totalEncounters: getTotalEncounters(),
        encounterArchetype: enc?.archetype || 'normal',
        enemySkin: enc?.skin || 'slime',
        selectedBossSkin: state.selectedBossSkin,
        arsenalPreviewWeaponId: state.arsenalPreviewWeaponId || arsenal.equipped,
        weaponCount: WEAPONS.length,
        wordAudioMapSize: Object.keys(WORD_AUDIO_MAP || {}).length,
        encounterHp: enc?.hp ?? 0,
        encounterMaxHp: enc?.maxHp ?? 0,
        isBoss: isCurrentBoss(),
        isBossTrial: state.isBossTrial,
        bossPhase: state.bossPhase,
        interrupts: state.interrupts,
        bossHp: state.bossHp,
        bossMaxHp: state.bossMaxHp,
        heroHp: state.heroHp,
        heroMaxHp: state.heroMaxHp,
        enemyRhythm: Number(state.enemyRhythm.toFixed(1)),
        enemyRhythmMax: rhythmMax,
        isRedZone: state.enemyRhythm < rhythmMax * 0.35 && state.enemyRhythmPaused <= 0,
        showCnHint: state.showCnHint,
        lastDefeated: state.lastDefeated,
        combo: state.combo,
        maxCombo: state.maxCombo,
        ultCharge: state.ultCharge,
        hasShield: state.hasShield,
        dailySeconds: state.dailySeconds,
        wrongCount: getWrongWords().length,
        isAnimatingShot: state.isAnimatingShot,
        level: prof.level,
        xp: prof.xp,
        levelXp: prof.levelXp,
        nextLevelXp: prof.nextLevelXp,
        coins: prof.coins,
        equippedWeapon: arsenal.equipped,
        roundSize: state.roundSize,
        favoriteCount: getFavoriteWords().length,
        enemyMode: stage ? stage.state.enemyMode : 'idle',
      };
    },
    grantCoins: (amount = 100) => {
      const res = addReward({ xp: 0, coins: Number(amount) || 0 });
      renderHome();
      syncProfileUI();
      return res.coins;
    },
    forceEnemyRhythm: (sec = 0.2) => {
      const rhythmMax = getCurrentRhythmMax();
      state.enemyRhythmPaused = 0;
      state.enemyRhythm = Math.max(0, Math.min(rhythmMax, Number(sec) || 0));
      if (stage) {
        stage.setEnemyRhythm(state.enemyRhythm, rhythmMax, 0);
      }
      syncEnemyRhythmVisuals(rhythmMax, isCurrentBoss());
      return state.enemyRhythm;
    },
    setHeroHp: (hp = 100) => {
      state.heroHp = Math.max(0, Math.min(state.heroMaxHp, Number(hp) || 0));
      if (stage) stage.setHeroHp(state.heroHp, state.heroMaxHp);
      updateBattleHUD();
      return state.heroHp;
    },
    fireWeaponDemo: (weaponId = null) => {
      const targetWeapon = WEAPONS.find((w) => w.id === weaponId) || getArsenal().weapon;
      fireArsenalDemo(targetWeapon);
      return targetWeapon.id;
    },
    triggerEyeRest: () => {
      showEyeRestModal();
    },
    triggerSkill: (kind) => {
      handleSkill(kind);
    },
    getCurrentAnswer: () => {
      const w = getCurrentWord();
      if (!w) return null;
      return {
        id: w.id,
        en: w.en,
        zh: w.zh,
        syllables: w.syllables,
        tricky: w.tricky,
      };
    },
  };
}

function init() {
  bindEvents();
  registerDebugHook();
  startTimers();
  switchScreen('home');
  switchHomeTab('lobby');
  renderHome();
}

init();

  })(__wordsG3, __memory, __audio, __vfx);
})();
