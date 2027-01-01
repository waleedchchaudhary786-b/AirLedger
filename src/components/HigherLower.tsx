// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { DISTRICTS, DIVISIONS, PMETA, PMONTHS, pIndex } from '../data/punjab'
import { monthLabel } from '../data/months'
import { useLang } from '../i18n'
import { SETTLE, SmokeNumber, useReduced } from '../motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { Icon, SourceChip } from './Bits'
import { DuelCompare, OPENER } from './DuelCompare'

/** Real monthly averages. Pairs are at least 12 µg/m³ apart, so an answer never turns on a rounding error. */
const C = (first) => {
    let e = [],
      t = new Set(),
      n = 0
    if (first) {
      // the first game opens with Gujranwala against Faisalabad, in any month where the gap is clear
      let [a, b] = OPENER,
        far = PMONTHS.filter((m) => Math.abs(DISTRICTS[a].m[m] - DISTRICTS[b].m[m]) >= 12),
        m = far[Math.floor(Math.random() * far.length)]
      if (m) (t.add([m, a, b].join()), e.push({ m, a, b }))
    }
    for (; e.length < 8 && n++ < 4e3;) {
      let n = PMONTHS[Math.floor(Math.random() * PMONTHS.length)],
        r = Math.floor(Math.random() * 36),
        i = Math.floor(Math.random() * 36),
        a = [n, Math.min(r, i), Math.max(r, i)].join()
      r === i ||
        t.has(a) ||
        Math.abs(DISTRICTS[r].m[n] - DISTRICTS[i].m[n]) < 12 ||
        (t.add(a),
        e.push({
          m: n,
          a: r,
          b: i,
        }))
    }
    return e
  }
const HLWave = 'M0 8Q25 -4 50 8T100 8T150 8T200 8T250 8T300 8T350 8T400 8V16H0Z',
  HLBox = (d) => {
    let q = d.match(/-?\d+(\.\d+)?/g).map(Number),
      X = q.filter((z, k) => k % 2 === 0),
      Y = q.filter((z, k) => k % 2 === 1),
      x0 = Math.min(...X),
      y0 = Math.min(...Y),
      W = Math.max(...X) - x0,
      H = Math.max(...Y) - y0,
      s = Math.max(W, H),
      p = s * 0.05
    return {
      box: `${x0 - p} ${y0 - p} ${W + p * 2} ${H + p * 2}`,
      sw: s * 0.024,
    }
  },
  HLDays = (k, m) => {
    let from = pIndex(m + '-01'),
      len = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(),
      q = DISTRICTS[k].basis.slice(from, from + len)
    return {
      got: q.split('m').length - 1,
      of: q.length,
    }
  }
function HLCard({ k, side, month, top, picked, shown, win, still, onPick }) {
  let { l: L, t: label, lang } = useLang(),
    D0 = DISTRICTS[k],
    val = D0.m[month],
    band = bandOf(val).i,
    open = picked != null,
    mine = picked === k,
    B0 = useMemo(() => HLBox(D0.d), [D0]),
    days = useMemo(() => HLDays(k, month), [k, month])
  return (
    <button className="hl" disabled={open} data-side={side} data-mine={mine} data-state={shown ? (win ? 'yes' : 'no') : ''} data-shake={shown && mine && !win} onClick={onPick}>
      {open && (
        <motion.span
          className="hl-smoke"
          aria-hidden="true"
          style={{
            '--c': BANDS[band].color,
          }}
          initial={
            still
              ? !1
              : {
                  y: '104%',
                }
          }
          animate={{
            y: `${(1 - (0.86 * val) / top) * 100}%`,
          }}
          transition={{
            duration: still ? 0 : 1.3,
            ease: SETTLE,
          }}
        >
          <svg viewBox="0 0 400 16" preserveAspectRatio="none">
            <path d={HLWave} />
          </svg>
          <svg viewBox="0 0 400 16" preserveAspectRatio="none">
            <path d={HLWave} />
          </svg>
          {[0, 1, 2, 3].map((q) => (
            <i
              key={q}
              style={{
                left: `${8 + q * 24}%`,
                animationDelay: `${-q * 1.3}s`,
              }}
            />
          ))}
        </motion.span>
      )}
      <svg className="hl-shape" viewBox={B0.box} aria-hidden="true">
        <path d={D0.d} pathLength={1} strokeWidth={B0.sw} />
      </svg>
      {shown && win && (
        <motion.span
          className="hl-stamp"
          initial={
            still
              ? !1
              : {
                  opacity: 0,
                  y: 190,
                  rotate: 7,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
            rotate: 0,
          }}
          transition={{
            type: 'spring',
            stiffness: 42,
            damping: 6.5,
          }}
        >
          {L({
            en: 'Dirtier',
            ur: 'زیادہ آلودہ',
          })}
        </motion.span>
      )}
      {shown && win && mine && !still && (
        <span className="hl-burst" aria-hidden="true">
          {Array.from(
            {
              length: 14,
            },
            (z, q) => (
              <i
                key={q}
                style={{
                  '--a': `${(q * 360) / 14}deg`,
                  '--r': `${q % 2 ? -150 : -105}px`,
                }}
              />
            ),
          )}
        </span>
      )}
      <span className="hl-body">
        <span className="mono !normal-case !tracking-normal">
          {mine
            ? L({
                en: 'Your pick',
                ur: 'آپ کا انتخاب',
              })
            : lang === 'ur'
              ? `${DIVISIONS[D0.div]} ڈویژن`
              : `${D0.div} division`}
        </span>
        <span className="display">{L(D0)}</span>
        <span className="num" dir="ltr">
          {open ? <SmokeNumber value={val} /> : <span className="hl-q">?</span>}
        </span>
        <span className="hl-meta">
          {shown && (
            <motion.span
              initial={
                still
                  ? !1
                  : {
                      opacity: 0,
                      y: 8,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
                ease: SETTLE,
              }}
            >
              <span className="hl-band">
                <Glyph i={band} size={18} />
                {label(BANDS[band].nameKey)}
              </span>
              <span>
                {L({
                  en: `${days.got} of ${days.of} days measured`,
                  ur: `${days.of} میں سے ${days.got} دن ناپے گئے`,
                })}
              </span>
            </motion.span>
          )}
        </span>
      </span>
    </button>
  )
}
function HLMap({ a: p, b: q, win, still }) {
  let { l: L } = useLang(),
    P = DISTRICTS[p],
    Q = DISTRICTS[q],
    W = win == null ? null : DISTRICTS[win]
  return (
    <div className="duel-map" dir="ltr">
      <svg
        viewBox={`-8 -8 ${PMETA.w + 16} ${PMETA.h + 16}`}
        role="img"
        aria-label={L({
          en: `Where ${P.en} and ${Q.en} are in Punjab`,
          ur: `پنجاب میں ${P.ur} اور ${Q.ur} کہاں ہیں`,
        })}
      >
        {DISTRICTS.map((z, k) => (
          <path key={z.id} d={z.d} data-side={k === p ? 'a' : k === q ? 'b' : void 0} />
        ))}
        <motion.path
          className="duel-link"
          d={`M${P.x} ${P.y}L${Q.x} ${Q.y}`}
          initial={
            still
              ? !1
              : {
                  pathLength: 0,
                  opacity: 0,
                }
          }
          animate={{
            pathLength: 1,
            opacity: 1,
          }}
          transition={{
            duration: still ? 0 : 0.9,
            delay: still ? 0 : 0.45,
            ease: SETTLE,
          }}
        />
        {[P, Q].map((z) => (
          <circle key={z.id} className="duel-dot" cx={z.x} cy={z.y} r="17" />
        ))}
        {W && <circle className="duel-ping" cx={W.x} cy={W.y} r="26" />}
      </svg>
    </div>
  )
}
function HLEnd({ rounds, res, still, again }) {
  let { l: L, lang } = useLang(),
    score = res.filter(Boolean).length,
    top = Math.max(...rounds.flatMap((q) => [DISTRICTS[q.a].m[q.m], DISTRICTS[q.b].m[q.m]]))
  return (
    <div className="panel duel">
      <div className="duel-end">
        <div>
          <p className="mono">
            {L({
              en: 'Your score',
              ur: 'آپ کا اسکور',
            })}
          </p>
          <p className="num mt-2 text-[clamp(5rem,16vw,9rem)]" dir="ltr">
            <SmokeNumber value={score} />/{rounds.length}
          </p>
          <p className="display mt-3 max-w-[20ch] text-[clamp(1.4rem,4vw,2rem)]">
            {L(
              score === rounds.length
                ? {
                    en: 'Every one right. You know this air.',
                    ur: 'سب درست۔ آپ اس ہوا کو جانتے ہیں۔',
                  }
                : score >= 5
                  ? {
                      en: 'A good eye. Look again at the ones you missed.',
                      ur: 'اچھی نظر۔ جو رہ گئے انہیں دوبارہ دیکھیں۔',
                    }
                  : {
                      en: 'Harder than it looks. Look again at the ones you missed.',
                      ur: 'یہ جتنا لگتا ہے اس سے مشکل ہے۔ جو رہ گئے انہیں دوبارہ دیکھیں۔',
                    },
            )}
          </p>
          <button className="btn mt-5" onClick={again}>
            <Icon name="reset" size={18} />
            <span>
              {L({
                en: 'Play again',
                ur: 'دوبارہ کھیلیں',
              })}
            </span>
          </button>
        </div>
        <ol className="duel-recap">
          {rounds.map((q, k) => {
            let pair = [q.a, q.b].sort((z, o) => DISTRICTS[o].m[q.m] - DISTRICTS[z].m[q.m])
            return (
              <motion.li
                key={k}
                initial={
                  still
                    ? !1
                    : {
                        opacity: 0,
                        y: 16,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: still ? 0 : 0.15 + k * 0.08,
                  duration: 0.6,
                  ease: SETTLE,
                }}
              >
                <p className="flex items-center gap-2 font-semibold">
                  <Icon name={res[k] ? 'check' : 'cross'} size={17} />
                  <span>{monthLabel(q.m, lang)}</span>
                  <span className="sr-only">
                    {L(
                      res[k]
                        ? {
                            en: 'right',
                            ur: 'درست',
                          }
                        : {
                            en: 'missed',
                            ur: 'غلط',
                          },
                    )}
                  </span>
                </p>
                {pair.map((z, o) => (
                  <p key={z} className="duel-row">
                    <span>{L(DISTRICTS[z])}</span>
                    <span className="duel-bar" aria-hidden="true">
                      <motion.i
                        data-top={o === 0}
                        initial={
                          still
                            ? !1
                            : {
                                scaleX: 0,
                              }
                        }
                        animate={{
                          scaleX: DISTRICTS[z].m[q.m] / top,
                        }}
                        transition={{
                          delay: still ? 0 : 0.35 + k * 0.08 + o * 0.1,
                          duration: still ? 0 : 0.9,
                          ease: SETTLE,
                        }}
                      />
                    </span>
                    <span className="num" dir="ltr">
                      {Math.round(DISTRICTS[z].m[q.m])}
                    </span>
                  </p>
                ))}
              </motion.li>
            )
          })}
        </ol>
      </div>
      <p className="mt-5 text-[0.88rem]">
        {L({
          en: 'Monthly averages in µg/m³, partly estimated.',
          ur: 'ماہانہ اوسط، مائیکروگرام فی مکعب میٹر، کچھ حصہ تخمینہ۔',
        })}{' '}
        <SourceChip id="paqi-data" />
      </p>
    </div>
  )
}
export default function HigherLower() {
  let { l: L, lang } = useLang(),
    still = useReduced(),
    [rounds, setRounds] = useState(() => C(!0)),
    [at, setAt] = useState(0),
    [res, setRes] = useState([]),
    [picked, setPicked] = useState(null),
    [shown, setShown] = useState(!1),
    box = useRef(null),
    nextBtn = useRef(null),
    R = rounds[Math.min(at, rounds.length - 1)],
    va = DISTRICTS[R.a].m[R.m],
    vb = DISTRICTS[R.b].m[R.m],
    win = va > vb ? R.a : R.b,
    lose = win === R.a ? R.b : R.a,
    top = Math.max(va, vb),
    flip = lang === 'ur' ? -1 : 1
  ;(useEffect(() => {
    if (picked == null) return
    let id = setTimeout(
      () => {
        ;(setShown(!0), setRes((q) => [...q, picked === win]))
      },
      still ? 0 : 1250,
    )
    return () => clearTimeout(id)
  }, [picked]),
    useEffect(() => {
      let q = document.activeElement
      shown &&
        (q === document.body || box.current?.contains(q)) &&
        nextBtn.current?.focus({
          preventScroll: !0,
        })
    }, [shown]))
  let streak = 0
  for (let q = res.length - 1; q >= 0 && res[q]; q--) streak++
  if (at >= rounds.length)
    return (
      <HLEnd
        rounds={rounds}
        res={res}
        still={still}
        again={() => {
          ;(setRounds(C()), setAt(0), setRes([]), setPicked(null), setShown(!1))
        }}
      />
    )
  let more = Math.round(top) - Math.round(Math.min(va, vb)),
    last = at === rounds.length - 1,
    card = (k, side) => (
      <motion.div
        initial={
          still
            ? !1
            : {
                opacity: 0,
                x: (side === 'a' ? -44 : 44) * flip,
              }
        }
        animate={{
          opacity: 1,
          x: 0,
        }}
        transition={{
          duration: 0.65,
          ease: SETTLE,
        }}
      >
        <HLCard k={k} side={side} month={R.m} top={top} picked={picked} shown={shown} win={k === win} still={still} onPick={() => setPicked(k)} />
      </motion.div>
    )
  return (
    <div ref={box} className="panel duel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <motion.p
          key={at}
          className="display text-[clamp(1.4rem,4vw,2rem)]"
          initial={
            still
              ? !1
              : {
                  opacity: 0,
                  y: 12,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
            ease: SETTLE,
          }}
        >
          {L({
            en: `Which was dirtier in ${monthLabel(R.m, 'en')}?`,
            ur: `${monthLabel(R.m, 'ur')} میں کون سا زیادہ آلودہ تھا؟`,
          })}
        </motion.p>
        <div className="flex items-center gap-3">
          <ol className="duel-pips" aria-hidden="true">
            {rounds.map((q, k) => (
              <li key={k} data-s={k < res.length ? (res[k] ? 'yes' : 'no') : k === at ? 'now' : ''}>
                {k < res.length && <Icon name={res[k] ? 'check' : 'cross'} size={12} />}
              </li>
            ))}
          </ol>
          <p className="mono" dir="ltr">
            {at + 1}
            {' / '}
            {rounds.length}
          </p>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={!1}>
        <motion.div
          key={at}
          className="duel-stage"
          exit={{
            opacity: 0,
            y: still ? 0 : -18,
            transition: {
              duration: still ? 0 : 0.22,
            },
          }}
        >
          {card(R.a, 'a')}
          {card(R.b, 'b')}
          <HLMap a={R.a} b={R.b} win={shown ? win : null} still={still} />
        </motion.div>
      </AnimatePresence>
      <div className="duel-say">
        <div aria-live="polite">
          {shown ? (
            <motion.div
              key={`v${at}`}
              initial={
                still
                  ? !1
                  : {
                      opacity: 0,
                      y: 10,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
                ease: SETTLE,
              }}
            >
              <p className="display text-[1.5rem]">
                {L(
                  picked === win
                    ? streak > 1
                      ? {
                          en: `Right. That is ${streak} in a row.`,
                          ur: `درست۔ لگاتار ${streak} درست جواب۔`,
                        }
                      : {
                          en: 'Right.',
                          ur: 'درست۔',
                        }
                    : {
                        en: `It was ${DISTRICTS[win].en}.`,
                        ur: `جواب ${DISTRICTS[win].ur} تھا۔`,
                      },
                )}
              </p>
              <p className="mt-1">
                {L({
                  en: `${DISTRICTS[win].en} averaged ${more} µg/m³ more than ${DISTRICTS[lose].en} that month.`,
                  ur: `اس مہینے ${DISTRICTS[win].ur} کا اوسط ${DISTRICTS[lose].ur} سے ${more} مائیکروگرام زیادہ تھا۔`,
                })}
              </p>
            </motion.div>
          ) : (
            <p>
              {L(
                picked == null
                  ? {
                      en: 'Hands up first. Then tap the district you think had more smog.',
                      ur: 'پہلے ہاتھ اٹھائیں۔ پھر اس ضلع پر دبائیں جہاں آپ کے خیال میں زیادہ سموگ تھی۔',
                    }
                  : {
                      en: 'The smoke is rising…',
                      ur: 'دھواں اٹھ رہا ہے…',
                    },
              )}
            </p>
          )}
        </div>
        {shown && (
          <button
            ref={nextBtn}
            className="btn"
            onClick={() => {
              ;(setAt(at + 1), setPicked(null), setShown(!1))
            }}
          >
            <span>
              {L(
                last
                  ? {
                      en: 'See your score',
                      ur: 'اپنا اسکور دیکھیں',
                    }
                  : {
                      en: 'Next',
                      ur: 'اگلا',
                    },
              )}
            </span>
          </button>
        )}
      </div>
      {shown && <DuelCompare key={at} a={R.a} b={R.b} />}
      <p className="mt-3 text-[0.88rem]">
        {L({
          en: 'Monthly averages in µg/m³, partly estimated. Bands are made for 24-hour values, so read them here only as a guide.',
          ur: 'ماہانہ اوسط، مائیکروگرام فی مکعب میٹر، کچھ حصہ تخمینہ۔ درجے 24 گھنٹے کی اقدار کے لیے ہیں، یہاں انہیں صرف رہنمائی سمجھیں۔',
        })}{' '}
        <SourceChip id="paqi-data" />
      </p>
    </div>
  )
}
