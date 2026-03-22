import React from 'react';
import Svg, { Circle, Line, Path, Text as SvgText, G } from 'react-native-svg';
import { COLORS, ELEMENT_COLORS, ZODIAC_SIGNS, PLANET_GLYPHS, ASPECT_TYPES } from '../../theme';

const SIZE = 340;
const CENTER = SIZE / 2;
const OUTER_R = SIZE / 2 - 8;
const ZODIAC_R = OUTER_R - 28;
const INNER_R = ZODIAC_R - 6;
const HOUSE_R = INNER_R - 50;
const PLANET_R = INNER_R - 22;
const CONNECTOR_R = INNER_R - 4;

function degToRad(deg) {
  return ((deg - 90) * Math.PI) / 180;
}

function pointOnCircle(cx, cy, r, angleDeg) {
  const rad = degToRad(angleDeg);
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const start = pointOnCircle(cx, cy, r, startAngle);
  const end = pointOnCircle(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

function getAspects(planets) {
  const aspects = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const diff = Math.abs(planets[i].fullDegree - planets[j].fullDegree);
      const angle = diff > 180 ? 360 - diff : diff;
      for (const [type, config] of Object.entries(ASPECT_TYPES)) {
        if (Math.abs(angle - config.angle) <= config.orb) {
          aspects.push({
            type,
            planet1: planets[i],
            planet2: planets[j],
            color: config.color,
          });
        }
      }
    }
  }
  return aspects;
}

export default function ChartWheel({ planets = [], houses = [], ascendantDeg = 0 }) {
  const rotation = -ascendantDeg;

  const zodiacSegments = ZODIAC_SIGNS.map((sign, i) => {
    const startAngle = i * 30;
    const endAngle = (i + 1) * 30;
    const midAngle = startAngle + 15;
    const elemColor = ELEMENT_COLORS[sign.element] || COLORS.primary;
    const labelPoint = pointOnCircle(CENTER, CENTER, (OUTER_R + ZODIAC_R) / 2, midAngle + rotation);
    const s1 = pointOnCircle(CENTER, CENTER, OUTER_R, startAngle + rotation);
    const s2 = pointOnCircle(CENTER, CENTER, ZODIAC_R, startAngle + rotation);

    return (
      <G key={`zodiac-${i}`}>
        {/* Colored arc segment */}
        <Path
          d={arcPath(CENTER, CENTER, (OUTER_R + ZODIAC_R) / 2, startAngle + rotation, endAngle + rotation)}
          stroke={elemColor}
          strokeWidth={OUTER_R - ZODIAC_R}
          fill="none"
          opacity={0.25}
        />
        {/* Divider line */}
        <Line
          x1={s1.x} y1={s1.y}
          x2={s2.x} y2={s2.y}
          stroke={COLORS.border}
          strokeWidth={0.8}
        />
        {/* Glyph label */}
        <SvgText
          x={labelPoint.x}
          y={labelPoint.y}
          fill={elemColor}
          fontSize={14}
          fontWeight="bold"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {sign.glyph}
        </SvgText>
      </G>
    );
  });

  const houseLines = houses.map((cusp, i) => {
    const angle = cusp + rotation;
    const outer = pointOnCircle(CENTER, CENTER, ZODIAC_R, angle);
    const inner = pointOnCircle(CENTER, CENTER, HOUSE_R, angle);
    const labelPoint = pointOnCircle(CENTER, CENTER, HOUSE_R + 12, cusp + rotation + (((houses[(i + 1) % 12] || cusp + 30) - cusp + 360) % 360) / 2);
    const isAngle = i === 0 || i === 3 || i === 6 || i === 9;

    return (
      <G key={`house-${i}`}>
        <Line
          x1={outer.x} y1={outer.y}
          x2={inner.x} y2={inner.y}
          stroke={isAngle ? COLORS.gold : COLORS.border}
          strokeWidth={isAngle ? 1.5 : 0.6}
          strokeDasharray={isAngle ? '' : '3,3'}
        />
        <SvgText
          x={labelPoint.x}
          y={labelPoint.y}
          fill={COLORS.textSecondary}
          fontSize={8}
          textAnchor="middle"
          alignmentBaseline="central"
          opacity={0.6}
        >
          {i + 1}
        </SvgText>
      </G>
    );
  });

  const aspects = getAspects(planets);
  const aspectLines = aspects.map((asp, i) => {
    const p1 = pointOnCircle(CENTER, CENTER, HOUSE_R - 5, asp.planet1.fullDegree + rotation);
    const p2 = pointOnCircle(CENTER, CENTER, HOUSE_R - 5, asp.planet2.fullDegree + rotation);
    return (
      <Line
        key={`aspect-${i}`}
        x1={p1.x} y1={p1.y}
        x2={p2.x} y2={p2.y}
        stroke={asp.color}
        strokeWidth={0.8}
        opacity={0.5}
      />
    );
  });

  const planetElements = planets.map((planet, i) => {
    const angle = planet.fullDegree + rotation;
    const pos = pointOnCircle(CENTER, CENTER, PLANET_R, angle);
    const edge = pointOnCircle(CENTER, CENTER, CONNECTOR_R, angle);
    const glyph = PLANET_GLYPHS[planet.name] || '•';

    return (
      <G key={`planet-${i}`}>
        {/* Connector line */}
        <Line
          x1={pos.x} y1={pos.y}
          x2={edge.x} y2={edge.y}
          stroke={COLORS.gold}
          strokeWidth={0.5}
          opacity={0.4}
        />
        {/* Planet glyph background */}
        <Circle
          cx={pos.x} cy={pos.y}
          r={10}
          fill={COLORS.card}
          stroke={COLORS.border}
          strokeWidth={0.5}
        />
        {/* Planet glyph */}
        <SvgText
          x={pos.x}
          y={pos.y}
          fill={COLORS.gold}
          fontSize={11}
          fontWeight="bold"
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {glyph}
        </SvgText>
      </G>
    );
  });

  return (
    <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
      {/* Background circle */}
      <Circle cx={CENTER} cy={CENTER} r={OUTER_R} fill={COLORS.card} stroke={COLORS.border} strokeWidth={1.5} />
      {/* Zodiac ring border */}
      <Circle cx={CENTER} cy={CENTER} r={ZODIAC_R} fill="none" stroke={COLORS.border} strokeWidth={1} />
      {/* Inner circle */}
      <Circle cx={CENTER} cy={CENTER} r={INNER_R} fill={COLORS.background} stroke={COLORS.border} strokeWidth={0.8} />
      {/* House circle */}
      <Circle cx={CENTER} cy={CENTER} r={HOUSE_R} fill="none" stroke={COLORS.border} strokeWidth={0.5} opacity={0.4} />

      {zodiacSegments}
      {houseLines}
      {aspectLines}
      {planetElements}

      {/* Center dot */}
      <Circle cx={CENTER} cy={CENTER} r={3} fill={COLORS.gold} />
    </Svg>
  );
}
