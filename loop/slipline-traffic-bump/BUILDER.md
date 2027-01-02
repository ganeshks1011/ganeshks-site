# Traffic bump + shunt + threading + anti-chain + overlap

Local server only, nothing staged/committed/deployed.

## Rules implemented
- Contact = inset oriented body boxes on drawn centres (lane
  offset + pass/yield shift). Clean pass with room: no slow, no
  meter. Wide-road pass shifts separate bodies; contact happens
  when space is genuinely insufficient (blocked yield, crossing,
  same-lane squeeze).
- Traffic bump (chase only, G.seenNow): slow cap 16 for 0.7s,
  catch meter +0.05 (damage), shake, toast/popup, traffic yields
  aside + clearing for 1.4s. Per-car cooldown 2.5s.
- Non-chase contact: yield/free-up only, never punishment.
- Shunt (angle-based, lane centres): clip police rear quarter
  while alongside/overtaking -> police speed x0.45 + 1.5s cap 13,
  player free. Head-on -> player slow cap 15/0.8s + meter 0.06.
  Side -> both scrub, no meter. Dead-astern tail is NOT a shunt
  (ram keeps that job); shunt checked before ram.
- Threading: clean tight pass in chase (gap <3.6m, speed >22,
  no contact) pays 150 x chain (cap x3, 4s window) + meter
  relief 0.03, per-car cooldown 6s, slip row THRD. No boost,
  no lane change mechanic.
- Anti-chain grace: one contact tax per 1.6s across bump/shunt/
  side; inside grace contacts only move traffic/police aside.
  Threading cannot pay inside grace or on a contact pass.
- Overlap flicker: policePassShift side chosen once per pass
  and held (was sign(lateral) teleport across player); police
  drawn by stable id in light+body passes, player last;
  deterministic render separation (police vs player 10.5m,
  police vs police 11.5m, capped) so bodies do not
  interpenetrate; player never moved. Player light pass now
  uses same passShift as body pass.

## Evidence
- evidence/capture.json + chase-bump-390.png (contact, toast,
  speed 37->16, meter 0.25->0.30), clean-pass-390.png (no
  contact, speed/meter unchanged), nonchase-yield-390.png
  (yield, no tax), shunt-390.png (rear-quarter, police
  30->13.5, player 37).
- ../slipline-overlap/evidence/frame-00..08.png + overlap.gif:
  lateral sweep +3..-3..+3, pass shifts stay one sign, draw
  order [0,1,2,3] throughout, taxi fully visible on top.
- Tests: contact bump vs clean vs chase vs non-chase; shunt
  rear-quarter vs head-on vs tail; threading once + no pay on
  contact; stable side/order/separation.
