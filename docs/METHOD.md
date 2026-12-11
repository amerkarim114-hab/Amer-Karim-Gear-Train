# Method

## Ratios

For one mesh:

```
ratio = z_driven / z_driver
train value = z_driver / z_driven = 1 / ratio
```

For a compound train the stages multiply:

```
overall ratio = product(z_driven) / product(z_driver)
```

## Speed and torque

```
omega_out = omega_in / overall ratio
T_out     = T_in * overall ratio * efficiency
P         = T omega
```

An ideal train carries the same power through every stage; with an efficiency the power falls by
that factor once, at the output. The tests check `T_out omega_out = P` stage by stage and compare
the ideal and lossy cases.

## Geometry, standard metric gears

```
pitch diameter  d = m z
centre distance a = m (z1 + z2) / 2
circular pitch  p = pi m
addendum        = m
dedendum        = 1.25 m
whole depth     = 2.25 m
```

## Hunting tooth

```
gcd(z1, z2) = 1  ->  every tooth meets every tooth
```

With a common factor, the same pairs meet again every revolution and wear concentrates on those
teeth. The four stage example in the demo uses 17:61, 19:57, 23:49 and 29:43, all coprime pairs.

## Worked example

Two stages, 20:40 and 15:45, input 1450 rpm and 18 N·m.

```
ratio = (40/20) * (45/15) = 2 * 3 = 6
train value = (20*15)/(40*45) = 300/1800 = 0.1667
omega_in = 1450 * 2 pi / 60 = 151.84 rad/s
omega_out = 151.84 / 6 = 25.31 rad/s = 241.7 rpm
T_out = 18 * 6 = 108 N m
P = 108 * 25.31 = 2733 W  (= 18 * 151.84)
```

Every one of those numbers is asserted by the CLI check in CI and by the test suite.
