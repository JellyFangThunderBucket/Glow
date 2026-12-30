// ==UserScript==
// @name         Glow
// @namespace    Glow
// @version      4.6.3
// @description  Glow developer tools for Safari
// @match        http://*/*
// @match        https://*/*
// @run-at       document-start
// @inject-into  page
// @noframes
// @grant        none
// ==/UserScript==
/*
MIT License

Copyright (c) 2025 Francesco De Stefano

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

This add-on has been rebuilt from scratch by Francesco De Stefano, the original author of Mobidevtools (which was based on eruda),
to remove all third-party dependencies and to provide a cleaner, fully native, and more efficient developer tool for Firefox on both Android and Desktop.
*/
/* Pixelify Sans is licensed under the SIL Open Font License 1.1. The dusk scene is original Glow pixel art. */
/*
Copyright 2021 The Pixelify Sans Project Authors (https://github.com/eifetx/Pixelify-Sans)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
*/
(() => {
"use strict";
if (window.top !== window || typeof window[Symbol.for("glow.safari.activate")] === "function") return;
const glowBrand = {"signature":"FDS–4.5.2","colors":{"steelBlue":"#5983A9","ceramicIvory":"#F8E8D8","champagneTitanium":"#C5B8A6","warmLight":"#FEF2E8","metalShadow":"#8C7665","deepSteel":"#2D4C68","midnight":"#203345","iceBlue":"#B3D0E8","porcelain":"#F7F4EF","ink":"#172A3A"},"light":"#2D4C68","dark":"#B3D0E8","laurel":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAIGNIUk0AAHomAACAhAAA+gAAAIDoAAB1MAAA6mAAADqYAAAXcJy6UTwAAAAGYktHRAD/AP8A/6C9p5MAAAAHdElNRQfqDBoHCwqHMe7uAAALFElEQVRYw+VXaXBUVRY+b+l9Sy9pOrtJgISELRshECCGYhWQVaKoiCyjWAwggogwUKWA6IALo+NCAIUoIMSwJWCCEBCyJ2QjSSeddJZOek3v6+v37vxwZqypAmF+zY/5ft26Ved83zl17jnnAvyPgT3s8ukpaXDs4/chLnkc0B4P1FfdwSsq7jJCAR9wggVrdn78UGf5B7cCEwwCRVGQmpaOT5qaw2ByOVw/exY27zoAHd19j1c0KWUsvPb6a4AQAtdgO8FYe3Da1ge0tRcw7PH2qhGhQDsGIegYBNrRjzuH1ARCCBBCUHjsr4/OwIHt6+GdD9+DsoLToOnuhZSJ4/HMResZhBBWdTl/anNTYzNJEHbAcGzNziPoYeTHDmzFSAJHNE1LkpKSE7IWr6/ekBOJvbr5XUzb18/ERMcATdMAAJC9fOPvhggF4Vb+LkDIB223zuEt5YUEQkHwW3WTrZ1VTfcKv/j5n1Fgh3esfmT0n7yzFhBCGEII7l74osyirqwOuMwTEELQdLuIUN85j/fc+xEaSo5BffG3v2VALBKCob0SuDIpAI2w5poKclzOcqq59FTeiMjY08IQOVF5s+R5SYj0DI4TZOq81cFHCVjIJeH9SydJhqaCNqv1lcycuSfcTruvr6MpL3Xhhoua6mJW6IjwIIbhKEgH4ecrV4D44uBOyEgZDXeulxCa1gaGTZKrqkp/yjUYjbu4XK6M4HDV2zZv3F5bVxdQRUQiCZeAhraehwooKDgEWr0FVdfWQeuDtr5xEybkDXR3Kro0mona5nukgMeLMvR3twybhgjjYC8SCniAnTqyA3JnzsHl8lDG7fFMHOjpuFFVWVlJsNjzoyIjm6mAf31kVHSVw+HA12zbz3T1Df1hEYqFfDjx0Q48OlzFDA4OTsNJ1jcGgykBoeCVyZlZk0dExU8Vi8Rqs9mAX7tcyBBvvbEBkqYvxEixCuGM72sWizWxreU+yRcIi9hs9t12tbqsU6126/V6UCiVUH2/7Q8FrMtbAJTPDS6HHZwuDyOXy3Gv1ztIU1T6pOm54XxRiJwXnlQoVsXgtH0IYd8cfAuPVYkZj9cXl5wyuUkgUwqaqn/VhISEiPRDg5WTMrOe5XI4+OFPjzIfHCsEiqIf+xRXzJmCnbt2FwAAFecfuC1XKGKtNhvKmDYryqzrsdwoLkxmaNoQE5+IEYtyJuLDVjvyBehx/X3aDWKhgJo88xmp3awXNNXXrOpStw0N6fVYU9cAqmnseHwjAID2ngEYr6SJhlsXkd1u1Y5MSNqUMWM2v6OhEmprKvk0wk8HGWRwezw4uW7LVhpwTFh48jtpb6/WZTbo+cNGPQ488dsb95+oR14T8cbq5+iRkWFPRA4AcPqDzVDb0ETv/7oIB4CbXfU3PrKaDNtNRgNjsVisI0eNVs6fO0eIYZiLWDp9Iug0muUqVdjKTrW6J0gzSYZ+zV6bcbAkIT1HP1B1EVyeAGw5ePyJBRSWVcIry+YBYWpDOw8ewuTg7entVnuHrbZpNqv1UmbmpLTu7q6gyWhoxT1eH7jc7jE+f2B5bFycor9P+8FT8aOjOVzezqqLX4F+2E2UV9YBemJ6AIQAbPZhAFEosWXVMiSWyj+MHz3GO9DfezgxKVnFIPSc2+NJ9AcCQCqUKjCbjBAWGQNsLj82dmRCjUQsWuvzur+XyWTA4wlQqFz6X9D/BoJggUgoALfLBXw+l+ByOPuenjl7t1SuSJDJ5GC32RiZQgnksMMNLh9VJVaowGw08AVcTl5sciowJNcRPzEDaI8bK7h6DwN48iRgGAZNnTrYnLUEAAAGmsvdEVEx4K+9ux4YmsOXKsHpparB7gIMIYQBACorOFJsMhrncTgsf/zoJI7N4ZyL4/h1vlBMps9aGYyPjQFNT+8TCcjOyoA796pBU3ONFQj4KZfT+aKAxzvV1tzgDdIMTyqVXpn98oaFACSG1RUfB5fTNcbt8cja2x7sEAj4i3z+wNWnZ0yv4wklpcAwvyIAfFR2OtNQ8gukzl/z6MgB4NiRfbD2zX3QevMswSFxGmdxZhiH+iffv9+0hEGQ6XA6riaOSTrAZrGHRWJxO950vwE6O9rYbDb7Qu6sec0sktWFaLrP6XQ+ixCcGJm9WDwqeyljUBuw1PlrIHyE4pECFAop/Gn7e3D00F48Kec5On7ynFA6GDwTCFAzXS5XO0kS7XPnL6rnsNnn29ta2Q11NUDOX7AIN+j1jfX1ddUSSci7i/NW++oqysMBIVoZET3SZ+z+iqsc+bzb6yUf3ClCgtAYOiYxBQn4fHB7PEAQOChkMjCYzHDh+5NY0GUhUYBCAMAEnMOnpMowVb9W0zJ+YqokY8r0KK36wZ5Bne5c9tTsJrlcThDJUVLsVmkxMhuHalMzp66Mjk+UGPp7FARHgMePTZGoGyrGVpUVlhp7O3rdDitEhIbAy8vnE5/ln4HoCBUEgwxYbXboq71GhMmFKOi2AoH8dE9zxVIC0K6wUWMZXU+nWSwWjY9NGCcdNhv7L/9YkHe/vtoRoBFGIsQwC/NexRURMZ2a9paFrJb67wxGQ4LD4ZSzSQz1dHdjRoNhQ2pa2guhqsgSmqMoHTdzdqD83DA+fWkuwsgkqLl6gohKm0Mbupq4Yrlqll7XO0nd1ZHs9gXA7rAjTbdmUqhCgalbG1vV2r5V63Ye7Lfq+/Dae+UMduHz3cBisWHYaiUQQ9N+PxUnk8nmmS0WBZfNSmexOXM9Hm+jMlTmzMzOzZGOiGgZ6GhcCwhVc4QSFsHiIEAoiJjgAkVE3KeWod64ittlPxtNlhihSBRF+b1lFAP3pSEhJq1W+xOOIZ0kREpIpVLa5/MDEacSwpo3dsD1orOw94PvYEZ2KiYSiXaPHDU6JyNrmmhc+hSBSMCJdtrtD2JGJQt9Lnt8W2vzCo/XW9qn1ej0un7G7/Mss5iNP4UqR8gQwdJZ9IO6lElTpqRmzXCGh4XhBIGn2+02jsVq/2HnkQLqxOG/wIuvbYMLP575bSlFzcfhTHE1mGx+fGCgnwGMGJWRnnY5O3duwojIGKbylxK8o7MTkSQBSoUCbHY7JuTzB6bPXrDM5/NE1d4tPx2gKK5ELAG90UgTJImNHz8BH50+jelurMIr7tysKr99Z0nA7x1KTByDFV6+htJSU+DL87d+34pPHtoGfD4PnE4HvnbXZ0yWAngfHsvfKJfLnte0t6r6BnTugN/XwCKJ28PDlrrUtIzXw8Ijl5qMBtzpdHwz0NdbyuXxcqkgkyUSCZ+KjY2DsJh4rbZbkz/nhU3fIoSYv+3ZAGKxGAUCAVi/++i/ewcAAMjEfPh41wYgSBJcLhceFhEF50ruMgWFxdhoOYvHZXMCjR336WuFRUgk5O3xB6gVRUUX58U+FRORkpryAxOk9yGcOOWlSPzLzw7wbC4//Npucq97aSU8k52M92p7gMflMhRFwab9+b/PjH8dvH4KeIiC8HAVDPSoUceDVtjy5jby8/wCtGnHHipUwKDyq+cRRTNheoN+VnNLyztikaBbIpboNN3djR6vZ6rZpK/YtvW9wMoXllDHL92jAACPEiPi6ME9tNWkR8rwaPjzgf8c6w/966yYlQpuH8CrS2dBfesDIHAcM1pscKOiCXX2N0LjjXIg2VyspvIexuVyYGrOTASIQVFJE2Dd8sWgVCowPp8PTpcbicViYBEE/P2HYtAODT+0fT8RLn21F/h8PgAgMFvspG5wkGGxWEyoQgHDVisulUhwjHIFRWIxWJ0+eOntT57U9f85/gF47X21MqOazgAAACV0RVh0ZGF0ZTpjcmVhdGUAMjAyNi0xMi0yNlQwNzoxMToxMCswMDowMHeGSt4AAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjYtMTItMjZUMDc6MTE6MTArMDA6MDAG2/JiAAAAKHRFWHRkYXRlOnRpbWVzdGFtcAAyMDI2LTEyLTI2VDA3OjExOjEwKzAwOjAwUc7TvQAAAABJRU5ErkJggg=="};
const glowPixelAssets = {"font":"data:font/woff2;base64,d09GMgABAAAAACAYABAAAAAAXYgAAB+3AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoEMG65WHIU6BmA/U1RBVCoAhGoRCArmGNB4C4NgAAE2AiQDhzIEIAWEdAeGNgwHG+xPNWxblgOD8yCcoK9AjETocYgcLoyidJGOKPj/PybINUTA80OotluNVNLCmn7GySc87nAa2+BOXZCIa57XJZR80YU+XOAKq1JQ6VfrnbUbrBIcQsSQBKkR5W/1Y1+7or4sXHbpdMinhC2eVbQAJ/FP5FGSY9RBPkF54qwqPeSbJ7GP6iM09knuz/Pb/HPfA6TESAT1GV8dvPdAjMLZ2IAxXrivK0pRZ4Bu4y2a7c+fLird71jkr2h90fZ7kSJJituwMYzWYTuBK3b/YzoN8Dxx1N7/e9qC7dZN0iR+nZw1YRNgxBdQgAV82U2RTTZ731oMxFfUeE9Cgu2b97+fk8nJzMmTk8ki/8Hn744p0oBl3X7rldhiOhi7IVT/0vmmkDLRhjrAimQYR05Ydn71u7TZ995KISjRu5rR7iRy0P8A/f8dt6z1WMdFc1cGqWhufVDs+xTqHWtTXCYVlPempyjt8Ln2mLXVVaq6RlSv/jpQt3BuddxBdODcwHdPB86N//9r6agQjkwU8LsvqKLwT+DTRhFIZj27AYJJNKqkrZAVuqeW/n+dr+u7X98BVoidIu9xy5tKe0/XDov0rqSXpxdVtpwc84kTVlwwBB30/wHb/6fAuIYYzt6pY7e0W7eeDtvWYR7r/7v8ZuftUuvxOIzc6mgW5di8JPdkMoXeJN3WvORnpxuH9Qhr8Qbov5Yp7ov4AFwmApUhvsn16tfW4FHEkjNWyrtycR8zIuZ2UqpF55VsSrAiX93XWG/Sf1kzdNPPW3hpmnNdK54VCRLCMMB9f48x68bvIa6whDCleUEBwdQCUAEYpiJGIxASJcIgiwgAEBEUPYycBGoQykwU3uNhjoSvQAQHhDUuEMO8Sx7ufR+I/IlPqXICQNlydBbvkujDUUYA5HJYYVvbLZ2gOt8ZHQAVEQCY3gQAgsHPDoYH4M0daUi66KMExLphJ6H9BcBrQZOSiITIIahZ4qH8TOnhOiZ2Ftr194kAIFKoGDoP5Rolf3sPsb14DzTRenRaWdAfyMJM+HrFgmGsO2ywou3C24O39NAjcIJbEodF7coiSrtEfjRcNVFONE+3FHG0JRZf5DklRyKiSSe0638ODr7yZxN+Jr3Mt7wcKFldFYmVeqT3alaHjc9eLB+J1vDEONRMh2Mg1ejD7WULDBc0Vf53dUsfxnPncWmdF5pDpZpDLd0EvR/5b/FWDoT9hds6oF3su3Giw/TqziyBEaUQgNs008bBmsV96SQGQAPIAZAOQAsgHrLZntjeSTulRzLSfZFs/gVGCptqyWEjJYiA5OtcKVm8uxu4aljsMCCrCjwUuNNSRZshyQQzVxf1ZhKk5KClz9ScWPJXAAy1oGliQjYnDurHsnJdmTHX2vEwUbOtDP6P/EcJiCaai21CIymgFQ8YgLHM29KcyYzSz88gZpVBFCU+TY5BUJMeb8TR/pqwcC8aF+bDT+ob6p1wrlLnDn4wrJG0vVf1cNznrMb1lVOWylnnDc2jNuhNiimUJ+43NX/t4jtlrADKKMgg1ty9Z0ZYHkmMdiiyAP5PSvWREoicglI4lXgJtJKlSEVIR6IZGBUqU6uORSsrG7s27TowOLwus3l49fLpN8JvuRVWWW2tddYL2WqnY4474aSXYGZCEBUZGRU5JVw4FZEIEXCxYonEiYOLF08kQYJYyZJJpUihkCqVFIEgki4dboYZcDo6Unp6IiQSjkKRotGUDAwiGBkpFCqkUKaMmFmVMNWqidWogalVR8yiXqQGDcQatUBatcLY2GDs7MK1aSPXoUM4B4dwHB6my2xy3bqJ9ZgHWWABxMlJzM0N4+Eh1qtXtD59MD4+Mfr1izNgiMSIEXLLLYdbYYUIa62FCwlR2mobmZ12kjnmhCgnnSRzwRSZl7xE5LLLcBgagkSSkwujoBQlnIpUggTRtLQwyZLFSJEiVqpUMunSYUgkDI2GMzCIY2QkV6iQXJky8WrVSWBhodWqVSIrK8TGJpydnUibNmrtOogwGGIcThIeT6LLbIiHB+LlpdGrl4qPT4R+/cRGjBDz81NbbjnMCivIrLJKWEhuHZ2VWe/DAiMM7LCVQlJIyjUrIBuIAFSqKYNKl7IThF6DIlIhkf8ZOPkV+WlbPQ+62Pf5mzfvwxzOzqTsq1s9a5/52XtdaGUsVvy+9mpxYlOhjNCQm9J/9uu9Ptu7xdqumfV3LeeLzMGEjIi97+/gd7lE9mGvWheqQ72829+AVK7lcGytuqqC+d8pUqxUmZol1fCs0XlwvKbyv5cgxd1SyBsKRkkEcaQzA7IZWh0tlDlVx0VtqAMW1YMGWTO6ceLpekM/w4xcjGfL42JFy1pw+fezDKgA0QR93GqM0NvaOVovbIEDvLozOdncxtZKn/nMLcf8Bnefw8yGOcx2oJmVZQOMOCc+uu7glBt4zBtfs76Ihscpe9ObtMno9kQIACF0KtYIsdOmjmYO03O10cU2O160Bp6x3miHR8syD5QSYFNRlbs9HGJ9JHvyNh9jNsXybOBUrjCSPC2sMN1wacRGQz8divC0O+Z4jewUL63wriHk62RRXjwZj8Wwo1d8bjV+txu/m/yUhGOfHbkdi3S2Qd+nKaAf0W4yNXD/nhDfPZNMxZyJjOVM4DWE9NJgYOnK+Kom1jB0z8icJ+J66DA4UkQZkUAQwPNm4WverunR7fCzxitSxNjoFMcPZ7GS03pzKXchGdgqx4IfSEIv/hAJnQ4NWGvbyuAhp7SftbH2XEeU4pITarFiSxfaSmpROv5SUCi0SreHGo3z7DseCvnEsQGRX5DAsFyVXaBapo6GT7St933LvZZqmCxrBW81QzVZWu+dEE+CknNS3qeuvHQZpCiF7o1mrXAPdKO0IUkOyeGQV7e2GtMrBnU5zeauu+TEc9xbhK7+iLkhyWnnPUHoYmu/tjE7u2PdjnNCJ70ugCm/T37NhBIZLuRBoSgVAeJIZwYktBkm+cDRtKKTIeZQHCQYY68Caggxl1s0BGSkeuVpMQAD4NUAejZ4nupKUsEQ7OjMcO8M2T4wJfv5NJepclaMO08K5aeY1G1jqkQpnv0imHFZ5wp2yoaQlzWSx01w2iTnCPrIRqg6jxg8+V0h47GTfC/CTil+H56L5TSfDwDzcdaoeA/J414zOznJBaZOMUVxEJY3gC1HskU3XBg1KSlv6LAbfAk7YEIQhNXAbajmxa04nBXqqY91PhOOioiPsSt9E9q25LTWm0CsNvq43gg/HnpacaLGvqdOFqaeBmtNmF27Lq47jz/BrzxxHNyJI4jj0Le9KJLDZr/fq4/5rpmdnOQCU/1LV4dTGe0R00XXOiHK6ZlIEAnvxWmsOhU5vyqnyOW9NO7yhK9cv9Jqr/L1LtZOOkMdoXqrOkXO3+tW/ar4dt/W0m3O2Vrdjs1X4fK3N+Mr40G16eXEQ0nUWSCjSlAo2dvrXwgNXfnM79tsHVB87nXPBdP54HwfkN0NswAgIgmXpBCmy6Uw0G67LGsLxJpS//vRx1ixRKRQKwr7PRfLkiJRNCUBhheEsVsE02oJXBK8xeC3Q1BKBKS2fZRYk5lyaEVCRO6DO2T9yHdvIUZFYqK+dbV7iNJdYtWrGgqTRJPbgKRW2kiwN7Gb3u2JrbASz6+xDjL01kxhw6viSUj0FlQZZB+MIiMpeidgLPESXy4WFJJbBrHDnCbkoBNYdBkEE4yPhmVjDzPRRbeQOV4XxqpJqUw4gOgbRmo0NuSDvwuBXsUuUNVSnA3YEwxmnABA2PYwRM0dlhhg97MBwF39T6MXJn+7u+ty4AbQhP6QMCcEnkasxOFbny8F+F1pF8AeAICe53EABBwKRAaIbQeg/Q1fHnlGEQAABgEANMBYAAAYABxALBwCEEtUB4B8BJFYBiWWOuSk6TCUW0dfnLfn3YVwES4lPkQSkUKkE1lEKXEy7UmPTo+bngYgGJXa64jTbF+7DPjgijeRSGgDSwbblWM43fQF/r9/1I/s9/vDfpU5AcCH1wTok/rBAT/pR4Tkw+9+08e+BQDoFjwpuspKJ3azXZ5w0CXveNqTTjntgOu2OWarQ7bb4TW3vWqPp14J8dTDRYgVV52qKzrnsPPectKXr5LoYtEw0ysj3r2b6/a/8BkvOesNW+z2sitecdWzvvCcpR7xpud950Wve8Ckr7ztGft8737LPGqTDSbsJYERkRILI6MUI1KUaBqJ1JKopMmSIVOOO9yULV8ukzwl9PpUMCtXZaZK1eq0aNSkmUO7Dp3q3WmeHnMsMNct8w0ZMGihALcxMzg95GEXXPSgKQj63xYBAPwAANArQHMQsQ+iCoAXAL0BAMBg/3cUiUB9nCl2GaNjzQBayhBNmsmDOZjyZpwwWEHN0ieUrragIVzzoMmIxw8SHRSvIwJChLW4LmRWL+CEvUdyMGTquKS0ODOKSAt6pjYgsbRknetARgcHxbEr13Glc2gbBM68mzqBluakPFqJD6F/DsDDoOAJnudC7c/EJqpTIJUj364s49OuS5vRsiDu0vfEHhkyI275T9E0tdHn6hLGHS/CJ5vlCZJNaQgLf3REXi/1uHQS8H82bLwG0/+VT4tuZAWobbdCE4RPXLJ4oZ3FmUlOUcSJAB4bGR7TfzqGe5ThmGnXHk7lQR/ZkgkVW2uCP8QpScb8ZElZj4B0WK3yvAYEj8A1SmwwOYZVZUXLhAeCLtzA5C6uJsalcevQyq3QuhICgjk2KQkaYCN5CyNUVMtCq8GrdT9cLcXYBFwrAMH6VKBczFoc1S8TO/vw1wOMUeuPXgeqrzNFzELzTQAkRstMHr04z3wTQSrKGHEQ0pTpI3wVbTKgtsagsVbR1QQHMVDkWUyI6/Qao7FVgwgzQtSImWVGhcbxESkwaSvj1kOsLMP5C7E5EqXgmAAxBtfyDPaCXAsscQ+JP+yrX2VWon2OHVL0jMPx5IBvxfmOHL0FxREj5sYDZfyzFsmQ5ZaRCc7kWbJ288nuiKl50MSDV6/hur4qlKO4G0Cx3twqAkOphtRAaQxiQi0HE0+XLyRLLCw/h5iRVWmUr7A674Ymz1bO976lPkrxOfjUY61Y9AAbCBi+BoPddBk6J7s+iwrjper35yj2jl3pwkc1z1guGYWkcavmqkNh4L8tz1sTRsNg7cAfzop6tHU4Q0SeJ+m1Ybzx5iTs0SBej/PTQV/3g5YvQRAyiCJR5j5rriSZbYf+THnAXexpG6tqpaT2I8KIXNW9YH9tuPEy2cjmSbbGRK6yjlx/Fzdp48Y1cf1Kn9vPdYfVnE/t5jXE9TrWYTRQrgMu9eLcmL2vuHL97hpITTtN2FEcX3mqF+4Ktd4DiCq0yhT1x3flw1/Hd38DlmtzS262q9yXI+0uZdxs6VYm5nge8k5xgjDkvYtnSpnGZP70esaXKRlZfxxtjPrF35E1/YA5L7yNtV9x+uImlZ/aYWlQkT9wLCGApUFdOmrusl01jnZ31PZ6UsRTa1CoGRt1t5f5ZgEmcR3jZ/r+ye/ho1wFni7CzjPsfHk28EUgOOUGpigvZnFq+PDoRcwH1ykPH3c5RgFnlOXUxYn/B7WISHUODY/uQcthNdmGGd2COK+klI0qelGUl8UZdHFFaMkLjGknSmqkbV5u11HRFo3rPLz4OvoXMtqUyrh4q5Brd356lerXyT1s00WtH0aggKY/iPefRvWg4u9ba14dkNJAIAJPZ1qPLaXNV6Bqo+dzoq5UaAoNyKUlXP2UYPpPxSM/eq+3dnqtd+kJAWKGCOKJKl1Zd7cJOkDzDP6cIYZIWoEbjPPxjANliF+z+BsmA05PCbehuC8i8VDwIHczVV4N3GuuKt27zqrnhnmXboVxgzUha+fjfAj0hmDo5f+v2bwKAAlQehbwjf3q7GcnzcmAiKlDlVcYtKz4s7ofO6tNKPIsdAT7Iv0YMoh9dUv5zvcuaXqXTGjEu0IHiD6UtjfEzC7WU7fsFqE0NIjsBBCVEeIHEQmMasXHZIJx5FQkWVJoq17WXMalQIXY6gXdUvjST6wgDdrP2KL4J9AwqimvkIunOVQvY7yR9+6qe7H3//5DZtNQd2xSIe+a01TItuJQICvr7rXrfs0nGIqaAHbwL/fGefW/8S9h5vMvwB2YB6GXKett1D2e4DlviCLLSHAzTMvuj4jLOPfTed8FQQxS/x+JA3oSTEWwneE4okKmZDuWUlWIEXLoamMrFsqFwnZZL0KueMWNR5SuVZPFCEsyEqnslMQFLxPL8jCWRp0RRShMEeiBtKIc16oHAjAd02LibOBAPigK1OWMLnEfsJw6wTZIFpFW1JE37M0Ti7qLhK6BcsknUWWq9gSladqWOuy6RtKyV66LQLFc8RUsC/PfZ5daFSUWZLP20WGKMaXFOUFPqXay3PQ3f65S93X5RDTCydAYpRLZb+bvQFrCZLAU6T5BCPSUgBXenjzd9g6IQqVDTpM9kU96S4w0Jk898SYZMPsLhqnqE/xKQwxLY14hHc7HO8ZlP6CarNKA33qbNYYQw13AopfOpTIdpmuiiBhx6SBmpmhMau2nkN1XX2PAXKxuH3DQHcZmPIASlveIeco9xr7bEjSdYM5WrtMQh9hO+7y396fvWJzwqc1Qp6By9al3SZ9qM6ScoK9PR+zF0BCmXh3v6EoEoo36pKefknapXvpmwmluX6YuVX1LPs0SI7onfyzndy3+mN1LhO1eekKKylPOpb0+8rs8LuaxgDuQ8xUl3lHMrpYIKGYZO1jC57VrctFkkdyu+8hBETH9fKtmUu2lWgqlSpDyVSCLOo2+/XSR+X/fv3tLBSFs4Y46afzltKB77X233pxtNj5uNK81D8T1TfUbXXVB3WBTH0953j/qH4PwW3p/X53P4fN6Gx1TDSLLW5PWVBJ8NSuJ6U9lDhTROW9vUJ66T/pciHdunaq515rNrN121e6c+8tC1wHxsem/ytN2hkmSGbLX7I6dReQNu2cWKlcbtEc2WOuqydk/xH6CivXUKn1m9dCLNqFTrczpPKWmolmAJXNBPQj34Ej1MKQHBMAUEJ4c7mmeAzmPwzQ1YFWueD6re+weWCga7Pc9v3oQymM8oGSyxC3ZL4GzGGC7tjkzevjF0JCrP42rU9gHIjUj3NwACuytp8CR/hE0exMdFKNE6LBK7ZWcTefhPWE9MlIdWzXwqZQ9UtIcBdmJUVRTqBgSKI3K4d5XUQwCzXcfPbf2pyArOQk2IwItWz0kmd3JSzAYhKShGl/4fUMkBfMD8x6n89TrrkjsyigRzLXnWz+uB0dTXy8xMeRkGDbg9m51T8xT7PIGIyyGO4d5RO2wo0lIac/Mvc7M/vmib95QZjDE9tn1HAamyP6E/h9fzZBTgq1DSA9StpdUlQaIZhpxu7CQjd0OmDfkzEgXF3cyC8bvK4PzRjMC0D65NEVog0qmyJ4w/GewZtRpynkXowZ7/MhS+UjwDyzbyiNa+BX1pY+iR+KF/6/no0V+aKhiqGWocsjZYn4Sjih4/y8wg28ahj9ga6vfK/QCDS6Uzxxr9DiM36nLhABL2kgKzK3ZUvwngoEgeMJyvzHIZ0g7SfrRX55CGBPqnuTZXATm/W8F3uqd+h/nIUv+y3Tf7b99IeROB6ZW2sGyY8+S8aVNyhnuVXKwzPitOzqru9cDA9cM7vtj/n7Ptq898xHLpys/aiKpJops+mT5ZwWNZCRZj4O4kHoXTVp1hg/yoYpf/Jhj0nF7GBp6O8pX9t0nYUzxHYeHb2n1Y8IM6WH+QsixQn8T2+Z/t+0cnuZu01n21Pjt5Awb4s7yr3op217VybgQd4a7LU8lwduiOvk5uOFiOQm3hI8SM8awwYDDLOZyOYmZDQgsCwEXywp+tlzC5rLicoc/yL66Et6tiIXJEoYzcsvQ5fn0ggBfCec/PR+8znkjz4DHUfxZ/tegd+R/pTYL46zOpqNUjgHCuiPf0815fyVliy1h9TY91ZT3VZJZ6O1xxPR10g3tOlJV8EVSXztJghvhCPsKeI4YvoO4j7q2umGGWzYzHMszrCZHWZZLSS4uSSHhtGVQfOEBAAeczDm4NFS5BOC/7XM5ZgQvjDGh1X78RpiGz0DxGlrCB724sDe1Dl0M24llu/AXdnYhpVvggAf+XTghEPIj+iO535BTQsBHPEcyv/z1Ak420FQq8TtBUsR0p5I0mT9MU0SqVZ2ovludvC5ZvVOtGSTy6cpskiI/JZNu0uQUNRaaO2tuWY7Hsrksw62PgzwTFDfbfor2JiCHvdVhONPDywB7HzmqYLgcjs0Tch+xPNL3yCxUumAdXsFpcgZhuF9NPU6pn1XTj9Pqh01nQ6MooFC0KJRtSnlGmixDnaFMu0OuqBMneVm8+u1CPFi5fXx71gKTUl0frUxOU8blwKpkI0U30xQTxVB0K603NiqjWWpd8zqKjVQWKaNaz2LJtiYqSglzUUbGxP3yQhmZE5kZffW2WtvWMPFNz6x1WGZWz7KezjXOsO9fO77mKersgYcuNqm9aqfJZlEZpKXZ0hRe31xv3e4b8D3yoaVlRZ1+vqUefp/g3EX163OZcca2UKu2roPe9PVTwlTsVHCqdJdZGOQusKyOXVfhPkmeMIFjCD8omniGp3iON/Msfzk7z3HlHH9+/HLCcmaO4yiO4Zrg0hOt+gt2n3X34YeOg+f1+YfVwxf0hYOe+yczEOCsx9EpLF69nM9as0JVlxVc7B9mOtkwm/SoMCYE2oNjQQ+Z4fWPtJeUS+BF6ucZjuWlMQXLdEX2uyaYKiGWNTMLXgv9fEy/3z60YWDD0OKhjQMbh/B9P3cPwtEnrhwh48imZUepOAoWXYVoIfQqmP+3t0xhb5cR89RadgrFcfTJg12Mb4upGjcgVBrn3oniDbd2FbAUCNu6ZB0aYyXbAeH/m0ww/jEBOGyL4QFMR5FkWyNJ6Sk71GJ2Uk+TjW1ZVAc1VlBpQFMa4jChfKQWkg0CdGGCX+gg8sryIBpbdoyMIluWHaeiKEBYICcANU83tu6RvinuIw3Juu1k9rd6kgTx/0YJeiEggPJHU8O7ZWFxgQIqwkr9u1iJvq+38ekGZW/SN0d/qqFYt53yuAksCxDoDSTcDafpQ+WG+5XAZmXANqVhWFnwQIcD90oK/4V1AHaELtxlggBMUAZs7mAYlBKUCQVKwKwMqOhgSKwkLDnprllhPgPTm6YzYGKBxkBjoDHQWFnMt8tgyH0AhxLY1iVg50cM9hM6FWzR7ckPAFTWBu40qOKQmUVggKDrwLALbTcF5Ltt+UQB7/Pyhcsunic5s8MCaNrNhsxGYLevmxGYVGB/YH9gf//9lX6246cjUfeGHfnkD1fc/Phj99XM9nw2zi/Xc+5WdBRA+f9vk7jY/u7oxuhoYCQVrSfYEMdneCTXIdNMYtGBhcnOptzs00shNdzjvW95Y4L4wJW+WnXVoPkS0a9xkLSQ54NkN3Op2dYqcchFT0ZMyczDStk5R3csPT385uLwAa9F3y+6XMw+I/WshAAg8OZnPeuZmf9SHP8SAHy0GDb227/Zm7y/3VOHcXEAJDAAAAi8w21QdFFq9rz4DpC7+f11r1mwWcrbVx88is9TAv/lOVDAVId8QFh98O7z5NioH2ZXo5Fn4NWG/TCPd+pF/FggjWSHNoXydvuXgkmfPd+PbxaiMWfwd21m0jFkWctmBJOOZ16zGatXwjzY3WAPH/FwFSbhLf4j/J8oD9F+E7PfywCo/2bRmn2kE7GxghQRQ9N9xlOUtib9WlkgKfubF4eXxRrolJr3zDHXavkHpVYbHAxUrjXgyVuk4elUGNbVGnUHDyRxxB9lOUKX7MqbrA5RM0fCT4M7PaTEWDMZPNDh8/hmghOOpTxpo1yTVzmY/gHgAZgBdVAL8TAbYgCDxH8nScj9SxrmkMxqcWLgkiEAP7CTyCFabIGNN6S0GQ4NZQAwlW50FUL6/yqMyo9X4SqdLRdRh4glyV0loeO7SqVQIY+ET3tllEhKC1mxYSRwfM+YT83Jy81jVAenfl7VBvksYIc8zrkuL5dFCB3mGjDCio1aePZKGRjUm2+YN+GjM6f5r+jlQxs0zM3AxqJFlj1UpwxwhxfDYnywWEjIRTM2Mw1uXcbKxqpuTilAu+fm52uNHXZanRDgNcoXVp3h2DyCiZG9XITOBJyzLMztexQO6uU0v8aq+FV4wqK06jnxJty8j57fPHR3ZlA/w+RkF+c7jzMoN6XsGefOr7Qvaru7dF/g9kr0knlOOem0922WZYFsX8nh9LJLLptBR490xVXXXP8whV3P5WJyw01ut93LGtnhO/kfwLBlr3qNx+tKlCpj9o1ytYC+bes1oN9e0ywG1ftag4Wh2EMfILDpFm8YlWABY+Hg15roUzDw8XlfF1kiaLF9BOd0+F6nWRxCGKylvznLPkBi1771qDsTIwkKg6c9Y5fdYj4QQ/9AhvVqaP2aFMngN78nR28l999EhSJQJDxRokRIluIEkQPS7fecdcJJRKtIdDEinXdBNQWlbnPMVOl5L5hy0YMecsxxT3qKmFwGmfXW2miDu6zSY7UnhCXWGpuLo/KDHz2MkCbV/eY6qKp40iSUmLqkNGlLLqXUiNJMqLHJm97zlre9P9ZQNW/YGXDKvLRvcL6vs705zD/gNZryinBXj0vM4R5vtXz4SFNuQV6fyZcNDjg/PWDYo/wUfPro6hGFyxsQyk89aPyO8iljdcnhM9XmJauM8Z+sz57/URrx5foMNVWdmhfT79LHEn1RWbSljYas3nfKMxa/vEj2PRRVOn+cn4xs7nz/aDUotqn4Cn+mSjbq9S0g1uZ3NBWpIsX0L0ezeHDsYTR94yzcBAA=","art":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAAA4CAMAAACcwwdBAAAAh1BMVEX/9M7/6bn/15j71p7s0LDgy7y9v9Hnsp3jrKLYrY23utScqcPSo52xobKmp7aHprLBnambjax/mrh3ma1ujaOrjJt8d5JieZV1b4tXc45WboZSbINGZ4FDZYFwVGNQWoBGWXtAXXU2VG43UW40SHAqQ14mOV4kOVg+NU0pLkkmNVMkL1AgMFJlmGNnAAAEFUlEQVR42u2WDVebMBSGMy1swjZciq0VqUVaq+3+/+8bCUm4CTdfUJ07Z49HCklI3vfem7Tk9z8O+W/gL5FFG0jV5YOg4QbyaN/x5LNn0HRkJMtodAnx1ybH7IIG8iklFLM8DQxBMn0JZeAlmLz7z14mQam69c4QuYTFQGIbLzvoJCOpVx9P0QUMhOXD73cCmXA6zUCU+cSVfBqSjpkllM40ALXO2CDzIO4CTEPrKAcvU1ulhU47Yw9ks6vXKdySvnCD2QUN0NEyWbTQl9iNko8iQ/ZTyPd7Ojyk6jbBRtq4ZkQty6vUaCORujmp2ZFYXhi1U11+pIHOwigoJGhdL+Yb3OJi7wn/RAMBGUiDEuFj8U1i0z87UJElFMk7GBiH8iMMRFQQ9SR/H5yBPF5vihrw7IHruTsQNUAvlIGATRxQRu6ckCdI8nRJFk/58ECNTmUAf5eGLkJ+BQDGu3tNAy5M/cE69DaWgXyKc5zUYoA6w2s+5/jk9wqYgWD7ZqidQ74yFvEBsM7JbgYDYCmCW9RMOrAl7MwR2yq3ba48Jp/uDEw1gIr/Dph9Etx7ILcA2MEbVoycXW5HrBRGxxnSj6ArhNsgvAZ8AxJt0Xzl4YywCiTBGqMN7BT98yqK83mOgxDZOwOvAQOzfHD9V1+urgwHrjJxGNj5ID6Hhpk7H6+v2+2WGeg+3t7ettvXu0CCAj42sAsCm/uTGHjQ+QwG3IoNweSo8TA9IT0nbkDQGzid7uPwGNAVv4OBgc5Ad/1YAzrrcE4CzABjPR1DlNOAYUfMUBQFnLCQlCW79PcnD8v1eimINuDSSFr+UR1bzIDGZuCHximGH1bA/Bs05g27mDpHGais6dgY1HXd30QZ2CCIzEADiIAKbRMZYO6aoxNooCxL8DTHQF2rOGw8BjSk2JY0aDtWRnydrto3Xm4YQKAEDBHzmM2lCI1ty4JMVEYJtd0fWj6PUdz0WHp/upHDWD2JWyz0VQsiTcy4N82xbX0GSsESlckOpVGjqHMeclcERLcYbhhox0cNeoy2URnAQ1mwRBRhaROGZVhgl30jCzMEPT8N5fLcf7wQfS4KQG1kwXxDGWj6s7SBGWjkV0GlWxyyLTehXZEa0MvxFoqrguSrMB/Wg7QhSJd4eO5hkzzH0JWO9mzftKNXmXixpFqWpws5KLuAN+x7wP5dES5Z7c6w4Zo+J7Wc1dif7bBPCVTfaueRQ26IzL64PWP5GHtU1FLIt0ErDTSjRq2EloheOLfchiBitVY5vvgG5c2soMp+jA5+DoeDyPXBTefF0iPMWTsKNYEoQjVAmhOP40JvhVjHz2mwkpzyMAeoyNAH10FeMwxogSYt91KpH3RVJe1NlwqUQFmlgssqjfzWlhCxKeAOrrSz5g9dZF4Kt+IOxQAAAABJRU5ErkJggg=="};
const glowDistribution = "userscript";
/* Runs in the inspected page. This runtime has no extension APIs or native bridge. */
const modules = Object.create(null);
const sessionKey = "glow:activation";
const preferencesKey = "glow:preferences";
const preservedLogsKey = "glow:preserved-console";
const preservedNetworkKey = "glow:preserved-network";
const memory = new Map();
let panelReady = false;
let activating = false;
let mountingPanel = false;
let launchVisibility = "open";
let closed = false;
let hooksEnabled = false;

function isAuditKey(key) {
  return key === "plugin:pharos:pending" || key.startsWith("plugin:pharos:last:");
}

function readSession(key, fallback) {
  try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function writeSession(key, value) {
  try {
    if (value == null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch { /* Pages can disable web storage or exhaust its quota. */ }
}

// A third-party replacement installed after Glow stays in place on close.
function createMethodHooks() {
  const cleanups = [];
  return {
    wrap(target, key, makeWrapper) {
      try {
        const prior = Object.getOwnPropertyDescriptor(target, key);
        const original = target[key];
        if (typeof original !== "function" || (prior && !("value" in prior))) return;
        const wrapped = makeWrapper(original);
        Object.defineProperty(target, key, prior ? { ...prior, value: wrapped } :
          { writable: true, configurable: true, value: wrapped });
        cleanups.push(() => {
          if (Object.getOwnPropertyDescriptor(target, key)?.value !== wrapped) return;
          if (prior) Object.defineProperty(target, key, prior);
          else delete target[key];
        });
        return original;
      } catch { /* A page can freeze its APIs. */ }
    },
    restore() {
      for (const dispose of cleanups.splice(0).reverse()) {
        try { dispose(); } catch { /* Preserve a page-owned replacement. */ }
      }
    },
  };
}

function installStyle(root, css) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

const settings = {
  async get(keys) {
    const result = {};
    for (const key of [].concat(keys)) {
      if (key === "mdtSettings") result[key] = { ...readSession(preferencesKey, {}), watches: memory.get("watches") || [] };
      else if (isAuditKey(key)) result[key] = readSession("glow:" + key, null);
      else if (memory.has(key)) result[key] = memory.get(key);
    }
    return result;
  },
  async set(values) {
    for (const [key, value] of Object.entries(values)) {
      if (key === "mdtSettings") {
        // Watch expressions can contain private data. Persist only visual preferences here.
        const { watches, ...preferences } = value;
        memory.set("watches", watches);
        writeSession(preferencesKey, preferences);
      } else if (isAuditKey(key)) writeSession("glow:" + key, value);
      else memory.set(key, value);
    }
  },
  async remove(key) { memory.delete(key); },
};

// In-process transport. Page objects stay local and never cross a message bridge.
function createLocalTransport(request) {
  const handlers = new Set();
  const report = console.warn.bind(console);
  return Object.freeze({
    request,
    subscribe(handler) {
      handlers.add(handler);
      return () => handlers.delete(handler);
    },
    publish(message) {
      for (const handler of handlers) {
        try { handler(message); }
        catch (error) { report("Glow event handling failed", error); }
      }
    },
  });
}

const transport = createLocalTransport(handleRuntimeRequest);
const notify = transport.publish;
const inspection = new Map();
const inspectionContext = Object.freeze({
  read(kind) { return inspection.get(kind) ?? null; },
  select(kind, value) {
    if (this.read(kind) === value) return;
    if (value == null) inspection.delete(kind);
    else inspection.set(kind, value);
    notify({ action: "inspectionChanged", kind, value });
  },
});

let preservedLogs = [];
let preserveLog = false;
let preserveNet = false;
let maskCredentials = false;
let capabilities;
const glowRuntime = {
  settings,
  listen: transport.subscribe,
  send: transport.request,
  context: inspectionContext,
  configure() { return capabilities ||= Object.freeze({ ...inspectionCapabilities(), distribution: glowDistribution }); },
};

async function handleRuntimeRequest(message) {
    const capture = modules.network;
    switch (message.action) {
      case "hello": {
        preservedLogs = readSession(preservedLogsKey, []);
        if (!Array.isArray(preservedLogs)) preservedLogs = [];
        return { logs: preservedLogs, net: capture?.snapshot() || [] };
      }
      case "panelStateChanged":
        closed = false;
        launchVisibility = message.visible ? "open" : "collapsed";
        writeSession(sessionKey, launchVisibility);
        return;
      case "closeDevTools":
        closed = true;
        stopCapture();
        writeSession(sessionKey, null);
        writeSession(preservedLogsKey, null);
        writeSession(preservedNetworkKey, null);
        preservedLogs = [];
        return;
      case "setMask":
        maskCredentials = message.enabled === true;
        if (maskCredentials) preservedLogs = preservedLogs.map(redactLog);
        return;
      case "setPreserve":
        if (typeof message.preserveLog === "boolean") {
          preserveLog = message.preserveLog;
          if (!preserveLog) { preservedLogs = []; writeSession(preservedLogsKey, null); }
        }
        if (typeof message.preserveNet === "boolean") {
          preserveNet = message.preserveNet;
          if (!preserveNet) writeSession(preservedNetworkKey, null);
        }
        return;
      case "logAppend":
        if (preserveLog) {
          const records = message.items.filter(item => !["input", "result"].includes(item.type));
          preservedLogs = preservedLogs.concat(maskCredentials ? records.map(redactLog) : records).slice(-250);
        }
        return;
      case "logClear":
        preservedLogs = [];
        writeSession(preservedLogsKey, null);
        return;
      case "clearNet":
        capture?.clear();
        writeSession(preservedNetworkKey, null);
        return;
      case "getBody": return capture?.body(message.id);
      case "aiStatus": return { supported: false };
    }
}

function redactLog(item) {
  return { ...item, text: maskText(item.text), srcUrl: maskURL(item.srcUrl) };
}

let flushPreservedLogs;
let flushPanelSettings;
addEventListener("pagehide", () => {
  modules.__MDT_HOOKS__?.drain();
  flushPreservedLogs?.();
  flushPanelSettings?.();
  if (!readSession(sessionKey, null)) return;
  if (preserveLog) writeSession(preservedLogsKey, preservedLogs);
  if (preserveNet) writeSession(preservedNetworkKey, modules.network?.preservable());
});

/* Mask named credential fields without invoking getters on captured objects. */
const maskedValue = "[redacted]";
function credentialField(name) {
  return /^(?:authorization|proxy[-_]?authorization|(?:set[-_]?)?cookies?|password|passwd|pwd|credentials?|(?:client[-_]?)?secret|(?:(?:access|refresh|id|auth|session|csrf|xsrf|bearer)[-_]?)?token|(?:x[-_]?)?(?:api[-_]?key|auth[-_]?token|csrf[-_]?token|xsrf[-_]?token)|session(?:[-_]?id)?|signature)$/i.test(name);
}
function maskURL(value, stripQuery = false) {
  if (!value) return value;
  try {
    const url = new URL(value);
    let changed = Boolean(url.username || url.password);
    url.username = url.password = "";
    if (stripQuery) { url.search = ""; url.hash = ""; return url.href; }
    const params = new URLSearchParams();
    for (const [key, val] of url.searchParams) {
      const sensitive = credentialField(key);
      if (sensitive) changed = true;
      params.append(key, sensitive ? maskedValue : val);
    }
    if (changed) url.search = params.toString();
    if (url.hash && /[=&]/.test(url.hash)) {
      const masked = maskText(url.hash);
      if (masked !== url.hash) { url.hash = masked; changed = true; }
    }
    return changed ? url.href : value;
  } catch { return value; }
}
function maskText(value, mime = "") {
  if (typeof value !== "string" || !value) return value;
  const trim = value.trimStart();
  if (/json/i.test(mime) || /^[{[]/.test(trim)) {
    try {
      let changed = false;
      const data = JSON.parse(value, (key, val) => {
        if (!credentialField(key)) return val;
        changed = true;
        return maskedValue;
      });
      return changed ? JSON.stringify(data, null, 2) : value;
    } catch { /* A bounded response can be a partial document. */ }
  }
  return value
    .replace(/("(?:[^"\\]|\\.)+"\s*:\s*)("(?:[^"\\]|\\.)*"?|[^\s,}\]]+)/g, (match, prefix) => {
      const key = prefix.match(/^"((?:[^"\\]|\\.)+)"/)?.[1];
      return key && credentialField(key) ? prefix + JSON.stringify(maskedValue) : match;
    })
    .replace(/\b([\w-]+)\s*([=:])\s*((?:Bearer |Basic )?[^\s&;,"']+)/gi, (match, key, separator) => {
      return credentialField(key) ? key + separator + maskedValue : match;
    });
}
function maskedNetwork(entry) {
  const maskHeaders = list => list?.map(header => ({
    ...header,
    value: credentialField(header.name) ? maskedValue :
      /^(location|referer|referrer)$/i.test(header.name) ? maskURL(header.value) : header.value,
  }));
  let reqBody = entry.reqBody;
  if (reqBody?.kind === "form") {
    reqBody = { ...reqBody, data: Object.fromEntries(Object.entries(reqBody.data).map(([key, values]) =>
      [key, credentialField(key) ? values.map(() => maskedValue) : values])) };
  } else if (reqBody?.kind === "raw") {
    reqBody = { ...reqBody, data: maskText(reqBody.data, entry.requestMime) };
  }
  return {
    ...entry, url: maskURL(entry.url), originUrl: maskURL(entry.originUrl),
    finalUrl: maskURL(entry.finalUrl), reqHeaders: maskHeaders(entry.reqHeaders),
    resHeaders: maskHeaders(entry.resHeaders), reqBody,
    frames: entry.frames?.map(frame => ({ ...frame, text: frame.text == null ? null : maskedValue })),
  };
}

/* All network information comes from page-visible APIs. Unknown numbers are null. */
function startNetworkCapture() {
  const entries = new Map();
  const responses = new Map();
  const updates = new Map();
  const evicted = new Set();
  const observed = new WeakSet();
  const payloads = new Map();
  const matches = new Map();
  const requests = new WeakMap();
  const realms = new Map();
  let frameScanTimer;
  const captureStartedAt = performance.now();
  const maxEntries = 1500;
  const bodyLimit = 128 * 1024;
  const configuredBudget = readSession("glow:network-body-budget", 2);
  let maxBodyBytes = ([1, 2, 4].includes(configuredBudget) ? configuredBudget : 2) * 1024 * 1024;
  let retainedBytes = 0;
  function dropBody(id) {
    retainedBytes -= responses.get(id)?.bytes || 0;
    responses.delete(id);
  }
  function trimBodies() {
    while (retainedBytes > maxBodyBytes || responses.size > 48) {
      const id = responses.keys().next().value;
      dropBody(id);
      const entry = entries.get(id);
      if (entry) {
        entry.hasBody = false;
        entry.bodyReason = "Captured body evicted from the memory cache.";
        record(entry);
      }
    }
  }
  const maxReaders = 6;
  const readers = new Set();
  const waiters = new Set();
  let timer, nativeFetch = window.fetch;
  let enabled = false;
  let sequence = 0;
  let generation = 0;

  function record(entry) {
    if (!enabled || entry.generation !== generation) return;
    entries.set(entry.id, entry);
    updates.set(entry.id, entry);
    if (entry.reqBody && !payloads.has(entry.id)) {
      payloads.set(entry.id, entry);
      if (payloads.size > 48) {
        const [id, old] = payloads.entries().next().value;
        payloads.delete(id);
        old.reqBody = null;
        old.requestBodyReason = "Captured payload evicted from the request cache.";
        updates.set(id, old);
      }
    }
    if (entries.size > maxEntries) {
      const oldest = entries.keys().next().value;
      entries.delete(oldest);
      dropBody(oldest);
      payloads.delete(oldest);
      updates.delete(oldest);
      evicted.add(oldest);
    }
    if (timer == null) timer = setTimeout(deliver, 90);
  }

  function snapshotEntry({ generation, matched, epoch, ...entry }) { return entry; }
  function deliver() {
    timer = null;
    const batch = [...updates.values()].map(snapshotEntry);
    const removed = [...evicted];
    updates.clear();
    evicted.clear();
    if (batch.length || removed.length) notify({ action: "netBatch", entries: batch, removed });
  }

  function start(url, method, type, started, data = {}, realm = window) {
    const target = new URL(url, realm.document.baseURI);
    if (!["http:", "https:", "ws:", "wss:"].includes(target.protocol)) return null;
    const t0 = realm.performance.timeOrigin + started;
    const entry = {
      id: `${performance.timeOrigin}:${++sequence}`, generation, url: target.href,
      method, type, t0, epoch: realm.performance.timeOrigin, size: null, status: null, pending: true,
      originUrl: realm.location.href, thirdParty: target.origin !== realm.location.origin,
      source: ({ fetch: "Fetch", xhr: "XMLHttpRequest", ws: "WebSocket", sse: "EventSource", beacon: "sendBeacon", form: "Form submit event" })[type], ...data,
    };
    if (["xhr", "fetch", "beacon"].includes(type)) remember(entry, target.href);
    record(entry);
    return entry;
  }

  function remember(entry, url) {
    if (!matches.has(url) && matches.size >= maxEntries) matches.delete(matches.keys().next().value);
    const recent = matches.get(url) || [];
    matches.set(url, [...recent.slice(-31), entry]);
  }

  function finish(entry, details) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    Object.assign(entry, details, { pending: false });
    record(entry);
  }

  function headerList(headers) {
    return Array.from(headers || [], ([name, value]) => ({ name, value })).slice(0, 100);
  }

  function dataProperty(object, name) {
    return object == null ? undefined : Object.getOwnPropertyDescriptor(object, name)?.value;
  }

  function headerInput(value, realm) {
    if (value instanceof realm.Headers) return headerList(value);
    if (Array.isArray(value)) {
      const pairs = Object.getOwnPropertyDescriptors(value);
      const rows = [];
      for (let i = 0; i < Math.min(value.length, 100); i++) {
        const pair = pairs[i]?.value;
        if (!Array.isArray(pair) || pair.length !== 2) return null;
        const name = dataProperty(pair, "0"), text = dataProperty(pair, "1");
        if (typeof name !== "string" || typeof text !== "string") return null;
        rows.push([name, text]);
      }
      return headerList(new realm.Headers(rows));
    }
    if (!value || Object.getPrototypeOf(value) !== realm.Object.prototype && Object.getPrototypeOf(value) !== null) return null;
    const entries = Object.entries(Object.getOwnPropertyDescriptors(value));
    if (entries.some(([, descriptor]) => descriptor.enumerable && typeof descriptor.value !== "string")) return null;
    return headerList(new Headers(Object.fromEntries(entries.filter(([, descriptor]) => descriptor.enumerable)
      .map(([name, descriptor]) => [name, descriptor.value]))));
  }

  function requestBody(body, realm) {
    if (body instanceof realm.FormData) {
      const data = Object.create(null);
      // Budget the actual serialized preview, including escaping and field delimiters.
      let length = JSON.stringify({ kind: "form", data, truncated: false }).length;
      let truncated = false;
      let fields = 0;
      for (const [name, value] of realm.FormData.prototype.entries.call(body)) {
        if (++fields > 256 || name.length > bodyLimit - length) { truncated = true; break; }
        const isText = typeof value === "string";
        const raw = isText ? value : value.name;
        const prefix = raw.slice(0, 4096);
        const text = isText ? prefix : "[file: " + prefix + "]";
        const existing = data[name];
        const overhead = existing ? 1 : JSON.stringify(name).length + 3 + (fields > 1 ? 1 : 0);
        const remaining = bodyLimit - length - overhead;
        if (remaining < 2) { truncated = true; break; }
        let end = text.length;
        let size = JSON.stringify(text).length;
        if (size > remaining) {
          let low = 0, high = end;
          while (low < high) {
            const middle = Math.ceil((low + high) / 2);
            if (JSON.stringify(text.slice(0, middle)).length <= remaining) low = middle;
            else high = middle - 1;
          }
          end = low;
          size = JSON.stringify(text.slice(0, end)).length;
        }
        (data[name] ||= []).push(text.slice(0, end));
        length += overhead + size;
        truncated ||= raw.length > prefix.length || end < text.length;
        if (end < text.length) break;
      }
      return { kind: "form", data, truncated };
    }
    if (realm.ArrayBuffer?.isView(body) || realm.ArrayBuffer && body instanceof realm.ArrayBuffer ||
        realm.Blob && body instanceof realm.Blob) {
      return { kind: "binary", data: "Binary payload · " + (body.byteLength ?? body.size) + " bytes" };
    }
    if (body instanceof realm.URLSearchParams) {
      let data = "";
      for (const [name, value] of realm.URLSearchParams.prototype.entries.call(body)) {
        const remaining = bodyLimit - data.length;
        // Serialize only enough of this pair to know the retained prefix.
        const pair = (data ? "&" : "") + new realm.URLSearchParams([[name.slice(0, remaining + 1), value.slice(0, remaining + 1)]]);
        if (pair.length > remaining) return { kind: "raw", data: data + pair.slice(0, remaining), truncated: true };
        data += pair;
      }
      return { kind: "raw", data, truncated: false };
    }
    if (typeof body === "string") {
      return { kind: "raw", data: body.slice(0, bodyLimit), truncated: body.length > bodyLimit };
    }
    return null;
  }

  async function readBody(stream, onTimeout) {
    const reader = stream.getReader();
    let stopped = false;
    const stop = () => {
      stopped = true;
      clearTimeout(timeout);
      readers.delete(stop);
      // The clone's cancellation promise can wait for the application's branch.
      // Free our slot immediately, without awaiting or touching that branch.
      void reader.cancel().catch(() => {});
    };
    const timeout = setTimeout(() => {
      stop();
      onTimeout?.();
    }, 10000);
    readers.add(stop);
    try {
      const decoder = new TextDecoder();
      let length = 0;
      let body = "";
      while (!stopped) {
        const { done, value } = await reader.read();
        if (stopped) return null;
        if (done) return { body: body + decoder.decode(), truncated: false };
        const remaining = bodyLimit - length;
        body += decoder.decode(value.subarray(0, remaining), { stream: true });
        if (value.length > remaining) return { body, truncated: true };
        length += value.length;
      }
      return null;
    } finally {
      if (!stopped) stop();
      reader.releaseLock();
    }
  }

  function stopReaders() {
    for (const stop of readers) stop();
  }

  function saveBody(entry, body, truncated) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    dropBody(entry.id);
    const bytes = body.length * 2;
    retainedBytes += bytes;
    responses.set(entry.id, { body, bytes, mime: entry.mime, truncated, note: truncated ? "Body preview truncated at the capture limit." : "" });
    entry.hasBody = true;
    record(entry);
    trimBodies();
  }

  function captureTextResponse(entry, response) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    if (!response.body) {
      if (!entry.opaque) { entry.bodyReason = "Response has no body."; record(entry); }
      return;
    }
    // Avoid teeing event streams, unknown live streams, and too many concurrent bodies.
    if (!/^(text\/(?!event-stream)|application\/(?:[^;]+\+)?(?:json|xml)\b|application\/(?:java|ecma)script\b)/i.test(entry.mime || "")) {
      entry.bodyReason = entry.opaque ? "Opaque response restricted by the browser." :
        "Binary, event-stream, or unknown media type. The original stream was left untouched.";
      record(entry);
      return;
    }
    if (readers.size >= maxReaders) {
      entry.bodyReason = "Body capture was skipped during concurrent requests. Response metadata is available.";
      record(entry);
      return;
    }
    let stream;
    try { stream = response.clone().body; }
    catch { entry.bodyReason = "Response stream could not be cloned."; record(entry); return; }
    void readBody(stream, () => {
      if (entry.generation === generation && entries.has(entry.id)) {
        entry.bodyReason = "Body capture timed out. The application stream was left open.";
        record(entry);
      }
    }).then(result => {
      if (result) saveBody(entry, result.body, result.truncated);
    }).catch(() => { /* An unreadable body does not affect the page branch. */ });
  }

  function describeFetch(args, started, realm) {
    const [input, init] = args;
    const request = input instanceof realm.Request ? input : null;
    if (!request && typeof input !== "string" && !(input instanceof realm.URL)) return null;
    const optionsKnown = init == null || Object.getPrototypeOf(init) === null ||
      Object.getPrototypeOf(init) === realm.Object.prototype;
    const optionHeaders = dataProperty(init, "headers");
    const optionMethod = dataProperty(init, "method");
    const method = optionsKnown && (init == null || !("method" in init) || optionMethod !== undefined) ?
      optionMethod === undefined ? (request?.method || "GET") : typeof optionMethod === "string" ? normalizeMethod(optionMethod) : "" : "";
    const reqHeaders = optionHeaders !== undefined ? headerInput(optionHeaders, realm) :
      request && (init == null || !("headers" in init)) ? headerList(request.headers) : null;
    const body = dataProperty(init, "body");
    const bodyKnown = optionsKnown && !request?.body && (init == null || !("body" in init) || Object.getOwnPropertyDescriptor(init, "body") && "value" in Object.getOwnPropertyDescriptor(init, "body")) && body == null;
    return start(request?.url ?? input, method, "fetch", started, {
      reqHeaders, reqBody: requestBody(body, realm), bodyKnown,
      requestBodyReason: request?.body && body == null ? "Request stream left untouched." : null,
    }, realm);
  }
  function normalizeMethod(method) {
    const upper = method.toUpperCase();
    return /^(DELETE|GET|HEAD|OPTIONS|POST|PUT)$/.test(upper) ? upper : method;
  }

  function installFetch(realm, hooks) {
    const original = hooks.wrap(realm, "fetch", fetch => function (...args) {
      if (!enabled) return Reflect.apply(fetch, this, args);
      const started = realm.performance.now();
      const promise = Reflect.apply(fetch, this, args);
      let entry;
      try { entry = describeFetch(args, started, realm); } catch { /* Page fetch is authoritative. */ }
      if (!entry) return promise;
      // Forward the original rejection to the returned promise, preserving normal
      // unhandledrejection behavior for callers that do not attach a handler.
      return promise.then(response => {
        try {
          const finalUrl = response.url || null;
          if (finalUrl && finalUrl !== entry.url) remember(entry, finalUrl);
          const ready = realm.performance.timeOrigin + realm.performance.now();
          finish(entry, {
            status: response.status || null, statusText: response.statusText,
            tHeaders: entry.tHeaders ?? ready, observedHeaders: ready,
            resHeaders: response.type === "opaque" || response.type === "opaqueredirect" ? null : headerList(response.headers),
            mime: response.headers.get("content-type"), finalUrl, redirected: response.redirected, opaque: /^opaque/.test(response.type),
          });
          captureTextResponse(entry, response);
        } catch { /* Diagnostics must never change fulfillment. */ }
        return response;
      }, error => {
        try { finish(entry, { error: error?.name === "AbortError" ? "Aborted" : "Fetch failed" }); } catch {}
        throw error;
      });
    });
    if (original && realm === window) nativeFetch = original;
  }

  function installXHR(realm, hooks, signal) {
    const xhr = realm.XMLHttpRequest?.prototype;
    if (!xhr) return;
    hooks.wrap(xhr, "open", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      const [method, url] = args;
      if (enabled && typeof method === "string" && (typeof url === "string" || url instanceof realm.URL)) {
        try { requests.set(this, { method: normalizeMethod(method), url: new URL(url, realm.document.baseURI).href, reqHeaders: new Map() }); } catch {}
      } else requests.delete(this);
      return result;
    });
    hooks.wrap(xhr, "setRequestHeader", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      const [name, value] = args;
      const request = requests.get(this);
      if (enabled && request && typeof name === "string" && typeof value === "string") {
        const key = name.toLowerCase();
        if (!/^(?:cookie2?|host|content-length|origin|referer|connection|user-agent|sec-)/i.test(key)) {
          request.reqHeaders.set(key, request.reqHeaders.has(key) ? request.reqHeaders.get(key) + ", " + value.trim() : value.trim());
        }
      }
      return result;
    });
    hooks.wrap(xhr, "send", original => function (...args) {
      const request = requests.get(this);
      if (!enabled || !request) return Reflect.apply(original, this, args);
      let entry;
      try { entry = start(request.url, request.method, "xhr", realm.performance.now(), {
        reqHeaders: headerList(request.reqHeaders), reqBody: /^(GET|HEAD)$/.test(request.method) ? null : requestBody(args[0], realm), bodyKnown: args[0] == null || /^(GET|HEAD)$/.test(request.method),
      }, realm); } catch { /* Preserve send even with unusual payloads. */ }
      if (!entry) return Reflect.apply(original, this, args);
      const control = new AbortController();
      waiters.add(control);
      const detach = () => { waiters.delete(control); signal.removeEventListener("abort", detach); control.abort(); };
      signal.addEventListener("abort", detach, { once: true });
      let failure;
      try {
        this.addEventListener("readystatechange", () => {
          if (this.readyState === 2 && entry.tHeaders == null) {
            entry.tHeaders = realm.performance.timeOrigin + realm.performance.now();
            if (this.responseURL && this.responseURL !== entry.url) remember(entry, this.responseURL);
          }
        }, { signal: control.signal });
        for (const event of ["abort", "error", "timeout"]) {
          this.addEventListener(event, () => {
            failure = { abort: "Aborted", error: "XHR failed", timeout: "Timed out" }[event];
          }, { once: true, signal: control.signal });
        }
        this.addEventListener("loadend", () => {
          detach();
          try {
            const stat = this.status || null;
            const resHeaders = stat == null ? null : this.getAllResponseHeaders().trim().split(/\r?\n/).filter(Boolean).map(line => {
              const at = line.indexOf(":");
              return { name: line.slice(0, at), value: line.slice(at + 1).trim() };
            });
            finish(entry, {
              status: stat, statusText: this.statusText, resHeaders,
              mime: this.getResponseHeader("content-type"), finalUrl: this.responseURL || null,
              tEnd: entry.tEnd ?? realm.performance.timeOrigin + realm.performance.now(), error: failure,
              observation: "XHR loadend",
            });
            if (this.responseType === "json" && this.response === null) {
              entry.bodyReason = "XHR returned null; the browser does not distinguish JSON null from a failed parse here.";
              record(entry);
              return;
            }
            if (["arraybuffer", "blob"].includes(this.responseType) && this.response) {
              entry.bodyReason = "Binary XHR response (" + (this.response.byteLength ?? this.response.size) + " bytes).";
              record(entry);
            }
            const text = this.responseType === "json" ? JSON.stringify(this.response) :
              !this.responseType || this.responseType === "text" ? this.responseText : null;
            if (typeof text === "string") saveBody(entry, text.slice(0, bodyLimit), text.length > bodyLimit);
            else if (this.responseType === "document") {
              entry.bodyReason = "XHR exposed a parsed document, not the original response bytes.";
              record(entry);
            }
          } catch { /* Safari can withhold fields for network errors. */ }
        }, { once: true, signal: control.signal });
      } catch { detach(); }
      try { return Reflect.apply(original, this, args); }
      catch (error) {
        detach();
        finish(entry, { error: "XHR send failed" });
        throw error;
      }
    });
  }

  function message(entry, direction, value) {
    if (!enabled || entry.generation !== generation || !entries.has(entry.id)) return;
    const frames = entry.frames ||= [];
    const text = typeof value === "string";
    frames.push({ direction, at: Date.now(), text: text ? value.slice(0, 512) : null,
      truncated: text && value.length > 512, bytes: text ? null : value?.size ?? value?.byteLength ?? null });
    if (frames.length > 16) frames.shift();
    entry.frameCount = (entry.frameCount || 0) + 1;
    record(entry);
  }

  function installChannels(realm, hooks, signal) {
    const sockets = new WeakMap();
    const channels = new Set();
    signal.addEventListener("abort", () => {
      for (const control of channels) control.abort();
      channels.clear();
    }, { once: true });
    for (const [name, type] of [["WebSocket", "ws"], ["EventSource", "sse"]]) {
      hooks.wrap(realm, name, original => new Proxy(original, {
        construct(target, args, newTarget) {
          const channel = Reflect.construct(target, args, newTarget);
          if (!enabled) return channel;
          try {
            const entry = start(channel.url, type === "sse" ? "GET" : "", type, realm.performance.now(), {}, realm);
            if (!entry) return channel;
            const control = new AbortController();
            const detach = () => { control.abort(); channels.delete(control); };
            if (channels.size >= 64) channels.values().next().value.stop();
            control.stop = detach;
            channels.add(control);
            sockets.set(channel, { entry, detach, signal: control.signal });
            const options = { signal: control.signal };
            channel.addEventListener("open", () => finish(entry, { observedState: "Open",
              protocol: type === "ws" ? channel.protocol || null : null }), options);
            channel.addEventListener("message", event => message(entry, "Incoming", event.data), options);
            channel.addEventListener("error", () => finish(entry, {
              observedState: type === "sse" && channel.readyState === 0 ? "Reconnecting" : "Connection error",
            }), options);
            if (type === "ws") channel.addEventListener("close", event => {
              finish(entry, { observedState: "Closed", closeCode: event.code });
              detach();
            }, { once: true, signal: control.signal });
          } catch {}
          return channel;
        },
      }));
    }
    if (realm.WebSocket?.prototype) hooks.wrap(realm.WebSocket.prototype, "send", original => function (...args) {
      const wasOpen = sockets.has(this) && this.readyState === 1;
      const result = Reflect.apply(original, this, args);
      try { if (wasOpen && !sockets.get(this).signal.aborted) message(sockets.get(this).entry, "Outgoing", args[0]); } catch {}
      return result;
    });
    if (realm.EventSource?.prototype) hooks.wrap(realm.EventSource.prototype, "close", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      try { const state = sockets.get(this); if (state) { finish(state.entry, { observedState: "Closed" }); state.detach(); } } catch {}
      return result;
    });
  }

  function installPageSends(realm, hooks, signal) {
    const proto = realm.Navigator?.prototype;
    if (proto) hooks.wrap(proto, "sendBeacon", original => function (...args) {
      const started = realm.performance.now();
      const result = Reflect.apply(original, this, args);
      try {
        if (typeof args[0] === "string" || args[0] instanceof realm.URL) {
          const entry = start(args[0], "POST", "beacon", started, {
            reqBody: requestBody(args[1], realm), bodyKnown: args[1] == null,
          }, realm);
          if (entry) finish(entry, { observedState: result ? "Queued by browser" : "Browser did not queue beacon" });
        }
      } catch {}
      return result;
    });
    function observeForm(form, submitter, state) {
      let method = (submitter?.getAttribute("formmethod") || form.method).toUpperCase();
      if (method === "DIALOG") return;
      if (!["POST", "GET"].includes(method)) method = "GET";
      const url = submitter?.hasAttribute("formaction") ? submitter.formAction : form.action;
      const entry = start(url, method, "form", realm.performance.now(), { requestBodyReason:
        "Form intent only; the final submitted fields and URL are not exposed without rebuilding the submission.",
      }, realm);
      if (entry) finish(entry, { observedState: state });
    }
    hooks.wrap(realm.HTMLFormElement.prototype, "submit", original => function (...args) {
      const result = Reflect.apply(original, this, args);
      try { observeForm(this, null, "Native submit() called"); } catch {}
      return result;
    });
    realm.document.addEventListener("submit", event => {
      const form = event.target;
      if (!(form instanceof realm.HTMLFormElement)) return;
      queueMicrotask(() => {
        try {
          if (signal.aborted) return;
          observeForm(form, event.submitter, event.defaultPrevented ? "Submission canceled" : "Submission event observed");
        } catch {}
      });
    }, { capture: true, signal });
  }

  function typeOf(item, target) {
    if (item.entryType === "navigation") return "doc";
    const kinds = {
      script: "script", img: "img", image: "img", audio: "media", video: "media", track: "media",
      fetch: "fetch", xmlhttprequest: "xhr", iframe: "iframe", frame: "iframe", beacon: "ping", ping: "ping",
    };
    if (kinds[item.initiatorType]) return kinds[item.initiatorType];
    if (item.initiatorType !== "css" && item.initiatorType !== "link") return "other";
    const path = target.pathname;
    if (/\.(?:woff2?|ttf|otf|eot)$/i.test(path)) return "font";
    if (/\.css$/i.test(path)) return "css";
    if (/\.(?:svg|png|jpe?g|webp|avif|gif|ico)$/i.test(path)) return "img";
    if (/\.(?:m?js|cjs)$/i.test(path)) return "script";
    return "other";
  }

  function resource(item, realm) {
    if (!enabled || !/^https?:/.test(item.name) || item.entryType === "navigation" && !item.responseEnd) return;
    const url = new URL(item.name);
    const type = typeOf(item, url);
    const epoch = realm.performance.timeOrigin;
    const t0 = epoch + item.startTime;
    if (observed.has(item)) return;
    observed.add(item);
    const id = `timing:${epoch}:${++sequence}`;
    const timingAccess = item.entryType === "navigation" || item.responseStart > 0 || item.transferSize > 0;
    const measures = {
      tSend: item.requestStart > 0 ? epoch + item.requestStart : null,
      tHeaders: item.responseStart > 0 ? epoch + item.responseStart : null,
      tEnd: item.responseEnd > 0 ? epoch + item.responseEnd : null,
      dur: Number.isFinite(item.duration) && item.duration >= 0 ? Math.round(item.duration * 10) / 10 : null,
      status: item.responseStatus > 0 ? item.responseStatus : null,
      size: timingAccess || item.deliveryType === "cache" ? item.transferSize ?? null : null,
      encodedSize: timingAccess ? item.encodedBodySize ?? null : null,
      decodedSize: timingAccess ? item.decodedBodySize ?? null : null,
      mime: item.contentType || null,
      protocol: item.nextHopProtocol || null, fromCache: item.deliveryType === "cache",
      timingSource: "Resource Timing", serviceWorker: item.workerStart > 0,
    };
    const recent = (matches.get(url.href) || []).filter(candidate => !candidate.matched && candidate.epoch === epoch &&
      candidate.generation === generation && candidate.type === type && entries.has(candidate.id));
    const nearest = recent.reduce((best, candidate) =>
      !best || Math.abs(candidate.t0 - t0) < Math.abs(best.t0 - t0) ? candidate : best, null);
    if (nearest && Math.abs(nearest.t0 - t0) < 35) {
      nearest.matched = true;
      for (const [key, value] of Object.entries(measures)) if (value != null && (key !== "status" || nearest.status == null)) nearest[key] = value;
      record(nearest);
      return;
    }
    record({ id, generation, url: url.href, method: "", type, t0, ...measures, pending: false,
      originUrl: realm.location.href, thirdParty: url.origin !== realm.location.origin,
      source: item.startTime < captureStartedAt && realm === window ? "Historical Resource Timing" : "Resource Timing",
      bodyReason: "Resource Timing exposes metadata only; no original response body." });
  }

  function attachRealm(realm, doc, frame) {
    const hooks = createMethodHooks();
    const control = new AbortController();
    const collect = item => { try { resource(item, realm); } catch {} };
    const scan = () => {
      for (const type of ["navigation", "resource"]) realm.performance.getEntriesByType(type).forEach(collect);
    };
    let observer, treeObserver;
    realms.set(doc, { frame, stop() { control.abort(); hooks.restore(); observer?.disconnect(); treeObserver?.disconnect(); } });
    installFetch(realm, hooks);
    installXHR(realm, hooks, control.signal);
    installChannels(realm, hooks, control.signal);
    installPageSends(realm, hooks, control.signal);
    scan();
    realm.addEventListener("load", scan, { once: true, signal: control.signal });
    doc.addEventListener("load", event => {
      if (event.target?.localName === "iframe") scheduleFrameScan();
    }, { capture: true, signal: control.signal });
    try {
      observer = new realm.PerformanceObserver(list => list.getEntries().forEach(collect));
      observer.observe({ type: "resource", buffered: true });
    } catch {}
    treeObserver = new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node =>
        node.nodeType === 1 && (node.localName === "iframe" || node.querySelector("iframe"))))) scheduleFrameScan();
    });
    treeObserver.observe(doc, { childList: true, subtree: true });
  }

  function scanFrames(doc = document) {
    for (const frame of doc.querySelectorAll("iframe")) {
      try {
        const child = frame.contentDocument;
        if (!child || !frame.contentWindow) continue;
        if (!realms.has(child)) attachRealm(frame.contentWindow, child, frame);
        scanFrames(child);
      } catch { /* Cross-origin and sandboxed frames are deliberately inaccessible. */ }
    }
  }
  function scheduleFrameScan() {
    if (frameScanTimer != null || !enabled) return;
    frameScanTimer = setTimeout(() => {
      frameScanTimer = null;
      for (const [doc, state] of realms) {
        if (state.frame && (!state.frame.isConnected || state.frame.contentDocument !== doc)) {
          state.stop(); realms.delete(doc);
        }
      }
      scanFrames();
    }, 100);
  }

  const saved = readSession(preservedNetworkKey, []);
  if (Array.isArray(saved)) for (const entry of saved.slice(-250)) {
    if (!entry || typeof entry.id !== "string" || !Number.isFinite(entry.t0) ||
        typeof entry.url !== "string" || !/^https?:\/\//.test(entry.url)) continue;
    entries.set(entry.id, {
      id: entry.id, url: entry.url, type: typeof entry.type === "string" ? entry.type : "other",
      method: typeof entry.method === "string" ? entry.method : "", t0: entry.t0, historical: true,
      status: Number.isFinite(entry.status) ? entry.status : null, size: Number.isFinite(entry.size) ? entry.size : null,
      dur: Number.isFinite(entry.dur) ? entry.dur : null, pending: false, generation, source: "Previous navigation",
    });
  }

  modules.network = {
    snapshot: () => [...entries.values()].map(snapshotEntry),
    preservable: () => [...entries.values()].slice(-250).map(({ id, url, method, type, t0, status, size, dur }) =>
      ({ id, url: maskURL(url, true), method, type, t0, status, size, dur })),
    body: id => responses.get(id),
    readBody,
    setBodyBudget(mib) {
      if (![1, 2, 4].includes(mib)) return;
      maxBodyBytes = mib * 1024 * 1024;
      trimBodies();
    },
    clear() {
      generation++;
      stopReaders();
      clearTimeout(timer);
      timer = null;
      entries.clear(); responses.clear(); payloads.clear(); retainedBytes = 0;
      updates.clear(); evicted.clear(); matches.clear();
    },
    setEnabled(value) {
      if (enabled === value) return;
      enabled = value;
      if (value) {
        attachRealm(window, document);
        scanFrames();
      } else {
        for (const state of realms.values()) state.stop();
        realms.clear();
        clearTimeout(frameScanTimer);
        frameScanTimer = null;
        for (const control of waiters) control.abort();
        waiters.clear();
        stopReaders();
        clearTimeout(timer);
        timer = null;
        updates.clear();
        evicted.clear();
        for (const entry of entries.values()) if (entry.pending) {
          entry.pending = false;
          entry.observedState = "Capture stopped";
        }
      }
    },
    fetch: (...args) => Reflect.apply(nativeFetch, window, args),
  };
}

/* Shared in-page measurements for Performance and Pharos. */
function createVitals() {
  const observers = [];
  let fcp = null, lcp = null, lcpEl = null;
  let cls = null, clsSources = [], windowScore = 0, windowStart = 0, lastShift = 0, windowSources = [];
  const interactions = new Map();
  const longTasks = [];
  const timeline = [];
  let timelineRevision = 0;
  const seen = new Map();
  let startTime = Infinity;
  let supported = new Set();

  function ownUI(node) {
    if (!node) return false;
    return Boolean(node.closest?.(glowSurfaceSelector) || node.getRootNode?.().host?.closest?.(glowSurfaceSelector));
  }

  function collect(type, list) {
    for (const entry of list) {
      const key = [entry.startTime, entry.duration, entry.name, entry.interactionId].join("/");
      const known = seen.get(type);
      if (known.has(key)) continue;
      known.add(key);
      if (known.size > 4000) known.delete(known.values().next().value);
      const pageEntry = type !== "event" || !ownUI(entry.target);
      const shiftSource = type === "layout-shift" ? entry.sources?.map(source => source.node).find(node => node && !ownUI(node)) : null;
      if (pageEntry && (type !== "layout-shift" || !entry.hadRecentInput && (!entry.sources?.length || shiftSource)) &&
          (type !== "largest-contentful-paint" || !ownUI(entry.element))) {
        timeline.push({ type, name: type === "layout-shift" ? "Layout shift " + entry.value.toFixed(3) : entry.name || type,
          start: entry.startTime, duration: entry.duration, node: shiftSource });
        if (timeline.length > 120) timeline.shift();
        timelineRevision++;
      }
      if (type === "paint" && entry.name === "first-contentful-paint") fcp ??= entry.startTime;
      else if (type === "largest-contentful-paint" && !ownUI(entry.element) && (entry.element || entry.startTime < startTime)) {
        lcp = entry.startTime;
        lcpEl = entry.element || null;
      } else if (type === "layout-shift" && !entry.hadRecentInput) {
        const sources = entry.sources?.map(source => source.node).filter(Boolean) || [];
        if (sources.length && sources.every(ownUI)) continue;
        const time = entry.startTime;
        if (!windowScore || time - lastShift >= 1000 || time - windowStart >= 5000) {
          windowScore = 0;
          windowStart = time;
          windowSources = [];
        }
        lastShift = time;
        windowScore += entry.value;
        windowSources = [...windowSources, ...sources.filter(node => !ownUI(node))].slice(-20);
        if (windowScore > cls) {
          cls = windowScore;
          clsSources = windowSources;
        }
      } else if (type === "event" && entry.interactionId > 0 && !ownUI(entry.target)) {
        interactions.set(entry.interactionId, Math.max(interactions.get(entry.interactionId) || 0, entry.duration));
        if (interactions.size > 200) {
          let minimum = entry.interactionId;
          for (const [id, duration] of interactions) if (duration < interactions.get(minimum)) minimum = id;
          interactions.delete(minimum);
        }
      } else if (type === "longtask" && Number.isFinite(entry.duration)) {
        longTasks.push({ at: entry.startTime, duration: entry.duration });
        if (longTasks.length > 3000) longTasks.splice(0, 200);
      }
    }
  }

  return {
    start() {
      if (observers.length || typeof PerformanceObserver !== "function") return;
      startTime = Math.min(startTime, performance.now());
      for (const type of ["paint", "largest-contentful-paint", "layout-shift", "event", "longtask"]) {
        if (PerformanceObserver.supportedEntryTypes && !PerformanceObserver.supportedEntryTypes.includes(type)) continue;
        try {
          if (!seen.has(type)) seen.set(type, new Set());
          const observer = new PerformanceObserver(list => collect(type, list.getEntries()));
          observer.observe(type === "event" ? { type, buffered: true, durationThreshold: 16 } : { type, buffered: true });
          observers.push([type, observer]);
          supported.add(type);
          if (type === "layout-shift") cls ??= 0;
        } catch { /* Unsupported measurement is represented as unavailable. */ }
      }
    },
    stop() {
      for (const [type, observer] of observers.splice(0)) {
        collect(type, observer.takeRecords());
        observer.disconnect();
      }
    },
    timeline() { return { revision: timelineRevision, entries: timeline.slice() }; },
    read() {
      for (const [type, observer] of observers) collect(type, observer.takeRecords());
      const nav = performance.getEntriesByType("navigation")[0];
      const sorted = [...interactions.values()].sort((a, b) => b - a);
      const count = Number.isFinite(performance.interactionCount) ? performance.interactionCount : interactions.size;
      const inp = sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(count / 50))] : null;
      return {
        fcp, lcp, lcpEl, cls: cls == null ? null : Math.round(cls * 1000) / 1000, clsSources,
        inp, longtasks: supported.has("longtask"),
        // WebKit does not expose the TTI endpoint. Keep this observed window
        // explicitly scoped from FCP to document load.
        tbt: supported.has("longtask") && fcp != null && nav?.loadEventEnd > 0 ?
          Math.round(longTasks.filter(task => task.at >= fcp && task.at < nav.loadEventEnd)
            .reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0)) : null,
        ttfb: nav?.responseStart > 0 ? Math.max(0, nav.responseStart - (nav.activationStart || 0)) : null,
        domContentLoaded: nav?.domContentLoadedEventEnd > 0 ? nav.domContentLoadedEventEnd : null,
        load: nav?.loadEventEnd > 0 ? nav.loadEventEnd : null,
        redirectCount: nav?.redirectCount ?? null, navType: nav?.type ?? null,
        loaded: document.readyState === "complete",
      };
    },
  };
}

const glowThemeKey = "glow:theme";
const brand = glowBrand.colors;
const glowThemes = {
  glow: {
    label: "Glow",
    colors: {
      "glow-scheme": "dark",
      bg: brand.midnight, bg1: brand.deepSteel, bg2: brand.deepSteel, bg3: "#375874",
      bdr: brand.steelBlue, wht: brand.ceramicIvory, dim: brand.champagneTitanium,
      acc: brand.iceBlue, info: brand.iceBlue, pur: brand.champagneTitanium, org: brand.warmLight,
      "glow-ink-rgb": "248,232,216", "glow-accent-rgb": "179,208,232",
      "glow-selected": brand.deepSteel, "glow-strong": brand.warmLight, "glow-on-fill": brand.ink,
      "glow-status": brand.deepSteel, "glow-status-active": brand.iceBlue,
      "glow-inset": brand.ink, "glow-shadow": "rgba(23,42,58,.65)",
      "glow-hero-start": brand.deepSteel, "glow-hero-end": brand.midnight,
      "glow-edge": brand.steelBlue + "80", "glow-outline": brand.iceBlue + "80",
      "glow-tag": brand.iceBlue, "glow-keyword": brand.iceBlue, "glow-string": brand.ceramicIvory,
      "glow-number": brand.champagneTitanium, "glow-comment": brand.champagneTitanium,
      "glow-function": brand.warmLight, "glow-property": brand.iceBlue, "glow-regexp": brand.ceramicIvory,
    },
  },
  dark: { label: "Glow Dark" },
  dracula: {
    label: "Dracula",
    colors: {
      "glow-scheme": "dark",
      bg: "#282a36", bg1: "#21222c", bg2: "#343746", bg3: "#44475a",
      bdr: "#44475a", wht: "#f8f8f2", dim: "#a5add0",
      acc: "#bd93f9", info: "#8be9fd", grn: "#50fa7b", yel: "#f1fa8c",
      red: "#ff6e6e", pur: "#ff79c6", org: "#ffb86c",
      "warn-bg": "rgba(241,250,140,.09)", "err-bg": "rgba(255,85,85,.12)",
      "glow-ink-rgb": "248,248,242", "glow-accent-rgb": "189,147,249",
      "glow-selected": "#44475a", "glow-strong": "#fff", "glow-on-fill": "#21222c",
      "glow-status": "#44475a", "glow-status-active": "#e2c8ff",
      "glow-inset": "#21222c", "glow-shadow": "rgba(0,0,0,.6)",
      "glow-hero-start": "#44475a", "glow-hero-end": "#282a36",
      "glow-edge": "#bd93f940", "glow-outline": "#bd93f980",
      "glow-tag": "#ff79c6", "glow-keyword": "#ff79c6", "glow-string": "#f1fa8c",
      "glow-number": "#bd93f9", "glow-comment": "#98a5ce", "glow-function": "#50fa7b",
      "glow-property": "#8be9fd", "glow-regexp": "#ffb86c",
      "glow-react": "#8be9fd", "glow-vue": "#50fa7b", "glow-angular": "#ff79c6",
    },
  },
  pixel: {
    label: "Pixel",
    colors: {
      "glow-scheme": "light",
      bg: "#f7f4ef", bg1: "#d7e4ee", bg2: "#eef3f6", bg3: "#c9d7e3",
      bdr: "#8aa0b3", wht: "#172a3a", dim: "#5c6d7c",
      acc: "#2d4c68", info: "#24557a", grn: "#1f6b4a", yel: "#8a5a12",
      red: "#9b2f3c", pur: "#5a4a78", org: "#8a4e22",
      "warn-bg": "#f3e6c4", "err-bg": "#f0ddd8",
      "glow-ink-rgb": "23,42,58", "glow-accent-rgb": "45,76,104",
      "glow-selected": "#d4e4f0", "glow-strong": "#172a3a", "glow-on-fill": "#f7f4ef",
      "glow-status": "#203345", "glow-status-active": "#d9e8f4",
      "glow-inset": "#ebe4d8", "glow-shadow": "rgba(23,42,58,.28)",
      "glow-hero-start": "#203345", "glow-hero-end": "#2d4c68",
      "glow-edge": "#2d4c6880", "glow-outline": "#2d4c6880",
      "glow-tag": "#2d4c68", "glow-keyword": "#1a4f86", "glow-string": "#8a3d1a",
      "glow-number": "#1f6b4a", "glow-comment": "#5d6c61", "glow-function": "#6b4a12",
      "glow-property": "#1d5a7a", "glow-regexp": "#9b2f3c",
      "glow-react": "#1d5a7a", "glow-vue": "#1f6b4a", "glow-angular": "#9b2f3c",
    },
  },
  light: {
    label: "Chrome DevTools Light",
    colors: {
      "glow-scheme": "light",
      bg: "#fff", bg1: "#f3f3f3", bg2: "#f8f9fa", bg3: "#e8eaed",
      bdr: "#d5d9df", wht: "#202124", dim: "#5f6368",
      acc: "#185abc", info: "#185abc", grn: "#137333", yel: "#7d5100",
      red: "#b3261e", pur: "#7b1fa2", org: "#914400",
      "warn-bg": "#fef7e0", "err-bg": "#fce8e6",
      "glow-ink-rgb": "32,33,36", "glow-accent-rgb": "26,115,232",
      "glow-selected": "#d2e3fc", "glow-strong": "#202124", "glow-on-fill": "#fff",
      "glow-status": "#185abc", "glow-status-active": "#e4eeff",
      "glow-inset": "#f8f9fa", "glow-shadow": "rgba(32,33,36,.24)",
      "glow-hero-start": "#e8f0fe", "glow-hero-end": "#f8f9fa",
      "glow-edge": "#1a73e840", "glow-outline": "#1a73e880",
      "glow-tag": "#881280", "glow-keyword": "#aa0d91", "glow-string": "#c41a16",
      "glow-number": "#1c00cf", "glow-comment": "#5d6c61", "glow-function": "#795e26",
      "glow-property": "#275b85", "glow-regexp": "#9c2b24",
      "glow-react": "#12617a", "glow-vue": "#137333", "glow-angular": "#a32255",
    },
  },
};

const savedGlowTheme = readSession(glowThemeKey, "glow");
let glowTheme = typeof savedGlowTheme === "string" && Object.hasOwn(glowThemes, savedGlowTheme) ? savedGlowTheme : "glow";

function setGlowTheme(theme) {
  if (!Object.hasOwn(glowThemes, theme)) return;
  glowTheme = theme;
  writeSession(glowThemeKey, theme);
}

function glowThemeCSS() {
  return Object.entries(glowThemes).flatMap(([id, { colors }]) => {
    if (!colors) return [];
    const declarations = Object.entries(colors).map(([name, value]) => `--${name}: ${value};`);
    return `:host([data-glow-theme="${id}"]) {
      ${declarations.join(" ")}
      --glow-muted: var(--dim); --glow-popover: var(--bg1); --glow-popover-border: var(--bdr);
      --ph-pass: var(--grn); --ph-average: var(--org); --ph-fail: var(--red); --ph-na: var(--dim);
    }`;
  }).join("\n") + "\n" + glowPixelCSS();
}

/* Pixel theme presentation. Color tokens live in themes.js; this sheet
   restyles Glow’s chrome, menus, and controls when Pixel is selected. */
function glowPixelCSS() {
  const font = glowPixelAssets.font;
  const art = glowPixelAssets.art;
  const corners = "polygon(0 6px,2px 6px,2px 2px,6px 2px,6px 0,calc(100% - 6px) 0,calc(100% - 6px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 6px,100% 6px,100% calc(100% - 6px),calc(100% - 2px) calc(100% - 6px),calc(100% - 2px) calc(100% - 2px),calc(100% - 6px) calc(100% - 2px),calc(100% - 6px) 100%,6px 100%,6px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 6px),0 calc(100% - 6px))";
  const badge = "polygon(0 3px,3px 3px,3px 0,calc(100% - 3px) 0,calc(100% - 3px) 3px,100% 3px,100% calc(100% - 3px),calc(100% - 3px) calc(100% - 3px),calc(100% - 3px) 100%,3px 100%,3px calc(100% - 3px),0 calc(100% - 3px))";
  return `
@font-face{font-family:GlowPixel;src:url("${font}") format("woff2");font-weight:400 700;font-style:normal;font-display:swap}
:host([data-glow-theme="pixel"]){
  --ui:system-ui,-apple-system,sans-serif;
  --glow-pixel-title:GlowPixel,ui-monospace,monospace;
  --glow-pixel-art:url("${art}");
  --glow-pixel-ink:#172a3a;
  --glow-pixel-paper:#f7f4ef;
  --glow-pixel-ice:#d7e4ee;
  --glow-pixel-mist:#e8eef3;
  --glow-pixel-butter:#f3e6c4;
  --glow-pixel-rose:#f0ddd8;
  --glow-pixel-shadow:#8aa0b3;
  --glow-pixel-rule:repeating-linear-gradient(90deg,var(--bdr) 0 3px,transparent 3px 6px);
  --glow-pixel-dither:repeating-conic-gradient(rgba(23,42,58,.07) 0 25%,transparent 0 50%) 0 0/6px 6px;
}
:host([data-glow-theme="pixel"]) :is(#mdt-root,#mdt-root *,.card,.card *,#glow-workspace-menu,#glow-workspace-menu *,.glow-har-compare,.glow-har-compare *){
  border-radius:0 !important;
}
:host([data-glow-theme="pixel"]) #mdt-root{
  background:var(--bg);
  color:var(--wht);
  border-top:2px solid var(--glow-pixel-ink);
  box-shadow:0 -3px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) #mdt-root.open{
  box-shadow:0 -3px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) #mdt-root.open::before{
  content:"";
  display:block;
  flex:none;
  height:36px;
  background:#1a2744 var(--glow-pixel-art) center/cover no-repeat;
  image-rendering:pixelated;
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) #mdt-handle{
  height:22px;
  background:var(--bg1);
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) #mdt-handle::before{
  width:54px;height:6px;
  background:repeating-linear-gradient(90deg,var(--glow-pixel-ink) 0 6px,transparent 6px 8px);
  border-radius:0;
  transition:none;
}
:host([data-glow-theme="pixel"]) #mdt-handle:hover::before,
:host([data-glow-theme="pixel"]) #mdt-root.mdt-grabbing #mdt-handle::before{
  width:54px;
  background:repeating-linear-gradient(90deg,var(--acc) 0 6px,transparent 6px 8px);
}
:host([data-glow-theme="pixel"]) :is(#mdt-topbar,#mdt-tbactions,#mdt-tabstrip,.mdt-toolbar,#mdt-con-toolbar,#mdt-con-settings,#mdt-styles-tabs,#mdt-src-subtabs,#mdt-src-filetabs,#mdt-src-nav,#mdt-src-dbg,#mdt-app-nav,#mdt-app-toolbar,#mdt-keys,#mdt-src-mobile-bar,#mdt-net-detail-tabs,.glow-pane-header){
  background:var(--glow-pixel-ice);
  color:var(--wht);
  border-color:var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) :is(#mdt-topbar,.mdt-toolbar,#mdt-con-toolbar,#mdt-src-subtabs,#mdt-app-toolbar){
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tab,.mdt-tabm-head,.mdt-tabm-name,.mdt-tabm-reset,.mdt-tabm-theme,.mdt-ndt,.mdt-stab,.mdt-src-stab,.mdt-chip,.mdt-guide-hero-title,.mdt-guide-step-title,.ph-h,.ph-btn,.mdt-guide-try,#mdt-src-statusbar,.card,.title,.row,.footer,.head){
  font-family:var(--glow-pixel-title);
  letter-spacing:0;
}
:host([data-glow-theme="pixel"]) .mdt-tab{
  font-family:var(--glow-pixel-title);
  font-weight:600;
  letter-spacing:0;
  color:var(--dim);
  border-bottom:0;
  box-shadow:inset 0 -3px 0 transparent;
}
:host([data-glow-theme="pixel"]) .mdt-tab.on{
  color:var(--glow-pixel-paper);
  background:var(--acc);
  box-shadow:inset 0 -3px 0 var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) .mdt-tab svg{image-rendering:pixelated}
:host([data-glow-theme="pixel"]) :is(#mdt-minbtn,#mdt-maxbtn,#mdt-closebtn,#mdt-menubtn,#glow-workspace-button){
  color:var(--acc);
  font-family:var(--glow-pixel-title);
}
:host([data-glow-theme="pixel"]) #mdt-closebtn{
  position:relative;
  color:transparent;
  font-size:0;
}
:host([data-glow-theme="pixel"]) #mdt-closebtn::before{
  content:"";
  position:absolute;
  left:50%;top:50%;
  width:3px;height:3px;
  margin:-7px 0 0 -7px;
  background:var(--acc);
  box-shadow:3px 3px 0 var(--acc),6px 6px 0 var(--acc),9px 9px 0 var(--acc),9px 0 0 var(--acc),6px 3px 0 var(--acc),3px 6px 0 var(--acc),0 9px 0 var(--acc);
}
:host([data-glow-theme="pixel"]) #mdt-closebtn:hover::before{
  background:var(--red);
  box-shadow:3px 3px 0 var(--red),6px 6px 0 var(--red),9px 9px 0 var(--red),9px 0 0 var(--red),6px 3px 0 var(--red),3px 6px 0 var(--red),0 9px 0 var(--red);
}
:host([data-glow-theme="pixel"]) #mdt-tmback{background:radial-gradient(#172a3a33 1px,transparent 1px) 0 0/5px 5px,#172a3a66}
:host([data-glow-theme="pixel"]) #mdt-tabmenu{
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) #mdt-tabmenu::before{
  width:54px;height:6px;border-radius:0;
  background:repeating-linear-gradient(90deg,var(--glow-pixel-ink) 0 6px,transparent 6px 8px);
  margin:6px auto 8px;
}
:host([data-glow-theme="pixel"]) .mdt-tabm-head{
  font-family:var(--ui);
  letter-spacing:0;
  color:var(--wht);
  background:var(--glow-pixel-butter);
  border-bottom:2px dotted var(--bdr);
}
:host([data-glow-theme="pixel"]) .mdt-tabm-theme{border-bottom:2px dotted var(--bdr);background:var(--glow-pixel-mist)}
:host([data-glow-theme="pixel"]) .mdt-tabm-row{
  border-bottom:1px solid transparent;
  background:var(--glow-pixel-rule) bottom/100% 2px no-repeat;
}
:host([data-glow-theme="pixel"]) .mdt-tabm-row.cur{background:var(--glow-selected)}
:host([data-glow-theme="pixel"]) .mdt-tabm-row:hover,
:host([data-glow-theme="pixel"]) .mdt-tabm-row.drag{background-color:var(--glow-pixel-mist);background-image:var(--glow-pixel-dither)}
:host([data-glow-theme="pixel"]) :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,select){
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:1px solid var(--glow-pixel-ink);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) :is(input,textarea)::placeholder{color:var(--dim);opacity:1}
:host([data-glow-theme="pixel"]) :is(select,option,optgroup){color:var(--wht);background:var(--glow-pixel-paper)}
:host([data-glow-theme="pixel"]) :is(input[type=checkbox],input[type=radio]){
  appearance:none;-webkit-appearance:none;
  width:20px;height:20px;
  border:1px solid var(--glow-pixel-ink);
  background:var(--glow-pixel-paper);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  display:inline-grid;place-items:center;
  accent-color:var(--acc);
}
:host([data-glow-theme="pixel"]) input[type=radio]{clip-path:${badge}}
:host([data-glow-theme="pixel"]) input[type=checkbox]:checked,
:host([data-glow-theme="pixel"]) input[type=radio]:checked{
  background:var(--acc);
  border-color:var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) input[type=checkbox]:checked::before{
  content:"";
  width:10px;height:8px;
  background:var(--glow-pixel-paper);
  clip-path:polygon(0 40%,20% 40%,20% 60%,40% 60%,40% 40%,60% 40%,60% 20%,80% 20%,80% 0,100% 0,100% 40%,80% 40%,80% 60%,60% 60%,60% 80%,40% 80%,40% 100%,20% 100%,20% 80%,0 80%);
}
:host([data-glow-theme="pixel"]) input[type=radio]:checked::before{
  content:"";width:6px;height:6px;background:var(--glow-pixel-paper);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tbtn,.mdt-con-tbtn,.mdt-app-tbtn,.mdt-sf-btn,.mdt-src-mob-btn,.mdt-chip,.mdt-ndt,.mdt-stab,.mdt-src-stab,.mdt-key,.ph-btn,.mdt-guide-try,.mdt-snip-run-btn,#mdt-pickbar-cancel){
  border:1px solid var(--glow-pixel-ink);
  background:var(--glow-pixel-paper);
  color:var(--acc);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  font-family:var(--glow-pixel-title);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tbtn.on,.mdt-con-tbtn.on,.mdt-chip.on,.mdt-sf-btn.on,.mdt-src-mob-btn.on,.mdt-ndt.on,.mdt-stab.on,.mdt-src-stab.on,.ph-btn){
  background:var(--acc);
  color:var(--glow-on-fill);
  box-shadow:inset 0 0 0 1px var(--glow-pixel-ink),1px 1px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) :is(.mdt-tbtn,.mdt-con-tbtn,.mdt-app-tbtn,.mdt-chip,.ph-btn,.mdt-guide-try,.mdt-key,.mdt-tabm-reset):active:not(:disabled){
  transform:translate(1px,1px);
  box-shadow:1px 1px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) .mdt-badge,
:host([data-glow-theme="pixel"]) .mdt-cnt,
:host([data-glow-theme="pixel"]) .mdt-plugin-badge,
:host([data-glow-theme="pixel"]) .mdt-tabm-hint{
  clip-path:${badge};
  border:1px solid var(--glow-pixel-ink);
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) :is(.mdt-logentry,.mdt-net-row,.mdt-drow2,.mdt-tree-node,.mdt-app-nav-item,.mdt-snippet-item,.mdt-ac-item,.ph-audit,.ph-item){
  background-image:var(--glow-pixel-rule);
  background-size:100% 2px;
  background-position:bottom;
  background-repeat:no-repeat;
}
:host([data-glow-theme="pixel"]) :is(.mdt-logentry:hover,.mdt-net-row:hover,.mdt-drow2:hover,.mdt-tree-node:hover,.mdt-app-nav-item:hover,.mdt-ac-item:hover){
  background-color:var(--glow-pixel-mist);
  background-image:var(--glow-pixel-dither),var(--glow-pixel-rule);
  background-size:6px 6px,100% 2px;
  background-position:0 0,bottom;
}
:host([data-glow-theme="pixel"]) :is(.mdt-net-row.sel,.mdt-drow2.sel,.mdt-tree-node.selected,.mdt-app-nav-item.sel,.mdt-snippet-item.active,.mdt-ac-item.sel,.mdt-app-table tr.sel td){
  background-color:var(--glow-selected);
  color:var(--glow-strong);
  box-shadow:inset 3px 0 0 var(--acc);
}
:host([data-glow-theme="pixel"]) .mdt-logentry:nth-child(even),
:host([data-glow-theme="pixel"]) .mdt-net-row:nth-child(even){background-color:rgba(215,228,238,.45)}
:host([data-glow-theme="pixel"]) :is(#mdt-ac,.mdt-i-menu,.mdt-ctx-menu,#glow-workspace-menu,.glow-har-compare,#mdt-itip,#mdt-closetoast,.mdt-toast){
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) :is(#mdt-logwrap,.mdt-le-msg,#mdt-dom-tree,.mdt-drow2,#mdt-src-code,#mdt-src-editor,.mdt-src-line,#mdt-net-list,.mdt-net-row,.mdt-app-table,#mdt-repl,#mdt-repl-hl){
  font-family:var(--mono);
}
:host([data-glow-theme="pixel"]) :is(.nc-ico,.mdt-tree-icon,.mdt-guide-mark){
  font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;
}
:host([data-glow-theme="pixel"]) .mdt-net-hdr{
  background:var(--glow-pixel-ice);
  color:var(--wht);
  border-bottom:2px solid var(--glow-pixel-ink);
  font-family:var(--glow-pixel-title);
  letter-spacing:0;
}
:host([data-glow-theme="pixel"]) .mdt-guide-meter{
  height:8px !important;
  background:var(--bg3) !important;
  border-bottom:2px solid var(--glow-pixel-ink);
  mask:repeating-linear-gradient(90deg,#000 0 7px,transparent 7px 9px);
}
:host([data-glow-theme="pixel"]) .mdt-guide-meter-fill{
  background:var(--acc) !important;
  transition:width .24s steps(6) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-dot{
  border-radius:0 !important;
  height:6px !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-mark{
  width:76px !important;height:76px !important;
  background:var(--glow-pixel-butter) !important;
  border:2px solid var(--glow-pixel-ink) !important;
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  animation-timing-function:steps(4,end) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-name{
  font-family:var(--glow-pixel-title) !important;
  font-size:18px !important;
  letter-spacing:0;
}
:host([data-glow-theme="pixel"]) .mdt-guide-nav{
  background:var(--glow-pixel-ice) !important;
  border-top:2px solid var(--glow-pixel-ink) !important;
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-back,.mdt-guide-next,.mdt-guide-nav .mdt-guide-try){
  border:2px solid var(--glow-pixel-ink) !important;
  border-radius:0 !important;
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  font-family:var(--glow-pixel-title) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-back{
  background:var(--glow-pixel-paper) !important;
  color:var(--acc) !important;
}
:host([data-glow-theme="pixel"]) .mdt-guide-next,
:host([data-glow-theme="pixel"]) .mdt-guide-nav .mdt-guide-try{
  background:var(--acc) !important;
  color:var(--glow-on-fill) !important;
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-back,.mdt-guide-next,.mdt-guide-nav .mdt-guide-try):active{
  transform:translate(1px,1px);
  box-shadow:1px 1px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) :is(#mdt-isel,#mdt-ihl){border-width:2px;border-style:solid;box-shadow:2px 2px 0 var(--glow-pixel-shadow)}
:host([data-glow-theme="pixel"]) #mdt-isel-lbl{
  background:var(--acc);color:var(--glow-on-fill);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) .mdt-pick-ring{border-radius:0 !important;animation-timing-function:steps(4,end)}
:host([data-glow-theme="pixel"]) .mdt-pick-dot{border-radius:0 !important}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-hero,.mdt-pcard,.mdt-uarow,.mdt-guide-step,.ph-metric,.mdt-ai-x,.mdt-ai-code,.mdt-net-body){
  background:var(--glow-pixel-paper);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) .mdt-guide-hero{
  background:#1a2744 var(--glow-pixel-art) center/cover no-repeat;
  image-rendering:pixelated;
  min-height:92px;
  color:var(--glow-pixel-paper);
  border:0;
  border-bottom:2px solid var(--glow-pixel-ink);
  box-shadow:none;
}
:host([data-glow-theme="pixel"]) .mdt-guide-hero-title,
:host([data-glow-theme="pixel"]) .mdt-guide-hero-sub{color:var(--glow-pixel-paper);text-shadow:1px 1px 0 #172a3a}
:host([data-glow-theme="pixel"]) .mdt-guide-step-num{
  background:var(--acc);color:var(--glow-on-fill);
  border:1px solid var(--glow-pixel-ink);
  clip-path:${badge};
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-prog-bar,.ph-bar,.mdt-bar-track,.mdt-net-waterfall,.mdt-tm-track){
  background:var(--bg3);
  border:1px solid var(--glow-pixel-ink);
  mask:repeating-linear-gradient(90deg,#000 0 7px,transparent 7px 9px);
  overflow:hidden;
}
:host([data-glow-theme="pixel"]) :is(.mdt-guide-prog-fill,.ph-bar>div,.mdt-bar-fill,.mdt-net-bar,.mdt-tm-bar){
  background:var(--acc);
  box-shadow:inset 0 -3px #0002;
  transition:width .24s steps(6);
}
:host([data-glow-theme="pixel"]) .ph-progress::before,
:host([data-glow-theme="pixel"]) [aria-busy="true"]::after{
  content:"";
  display:inline-block;
  width:7px;height:7px;
  margin:0 8px 2px 0;
  background:transparent;
  box-shadow:0 -10px var(--acc),10px 0 var(--glow-pixel-ink),0 10px var(--bdr),-10px 0 var(--glow-pixel-ice);
  animation:glow-pixel-orbit .85s steps(8) infinite;
  vertical-align:middle;
}
:host([data-glow-theme="pixel"]) .mdt-src-code-empty,
:host([data-glow-theme="pixel"]) .mdt-app-empty,
:host([data-glow-theme="pixel"]) .mdt-plugin-empty{
  background:
    var(--glow-pixel-dither),
    linear-gradient(110deg,var(--bg3) 36%,var(--glow-pixel-ice) 50%,var(--bg3) 64%) 100% 0/300% 100%;
  animation:glow-pixel-shimmer 1.8s steps(18) infinite;
  border:2px dashed var(--bdr);
  margin:12px;
}
:host([data-glow-theme="pixel"]) #mdt-src-statusbar{
  background:var(--glow-status);
  color:var(--glow-on-fill);
  border-top:2px solid var(--glow-pixel-ink);
  font-family:var(--ui);
}
:host([data-glow-theme="pixel"]) #mdt-dom-breadcrumb{background:var(--glow-inset);border-top:2px solid var(--glow-pixel-ink)}
:host([data-glow-theme="pixel"]) :is(#mdt-dom-gutter,.glow-splitter){
  background:repeating-linear-gradient(var(--bdr) 0 4px,transparent 4px 7px) center/4px 100% no-repeat,var(--bg1);
}
:host([data-glow-theme="pixel"]) #mdt-dom-gutter .mdt-grip,
:host([data-glow-theme="pixel"]) .glow-splitter::after{
  background:var(--glow-pixel-ink);
  box-shadow:0 7px 0 var(--glow-pixel-ink),0 -7px 0 var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) ::-webkit-scrollbar{width:8px;height:8px}
:host([data-glow-theme="pixel"]) ::-webkit-scrollbar-thumb{background:var(--acc);border:1px solid var(--glow-pixel-ink)}
:host([data-glow-theme="pixel"]) ::-webkit-scrollbar-track{background:var(--glow-pixel-mist)}
:host([data-glow-theme="pixel"]) *{scrollbar-color:var(--acc) var(--glow-pixel-mist)}
:host([data-glow-theme="pixel"]) :focus-visible{
  outline:2px dashed var(--acc);
  outline-offset:-2px;
}
:host([data-glow-theme="pixel"]) .mdt-ai-x{
  border-left:6px solid var(--acc);
  background:linear-gradient(90deg,rgba(45,76,104,.12) 0 9px,var(--glow-pixel-paper) 9px);
}
:host([data-glow-theme="pixel"]) .mdt-ai-x.anim::after{animation-timing-function:steps(7)}
:host([data-glow-theme="pixel"]) .glow-heritage{color:var(--acc);font-family:var(--ui)}
:host([data-glow-theme="pixel"]) .card{
  background:var(--glow-pixel-paper);
  color:var(--wht);
  border:2px solid var(--glow-pixel-ink);
  border-top:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
  font-family:var(--glow-pixel-title);
}
:host([data-glow-theme="pixel"]) .card::before{
  content:"";
  display:block;
  height:52px;
  background:#1a2744 var(--glow-pixel-art) center/cover no-repeat;
  image-rendering:pixelated;
  border-bottom:2px solid var(--glow-pixel-ink);
}
:host([data-glow-theme="pixel"]) .head{background:var(--glow-pixel-ice);border-bottom:2px dotted var(--bdr)}
:host([data-glow-theme="pixel"]) .title{font-family:var(--ui);font-weight:700}
:host([data-glow-theme="pixel"]) .dismiss{background:radial-gradient(#172a3a33 1px,transparent 1px) 0 0/5px 5px,#172a3a55}
:host([data-glow-theme="pixel"]) .row{
  background:var(--glow-pixel-rule) bottom/100% 2px no-repeat;
}
:host([data-glow-theme="pixel"]) .row:hover,
:host([data-glow-theme="pixel"]) .row:focus-visible{
  background-color:var(--glow-pixel-mist);
  background-image:var(--glow-pixel-dither);
}
:host([data-glow-theme="pixel"]) .footer{background:var(--glow-pixel-butter);border-top:2px dotted var(--bdr)}
:host([data-glow-theme="pixel"]) .footer .row{color:var(--acc);font-family:var(--ui)}
:host([data-glow-theme="pixel"]) .quick button{
  border:1px solid var(--glow-pixel-ink);
  background:var(--glow-pixel-paper);
  box-shadow:2px 2px 0 var(--glow-pixel-shadow);
}
:host([data-glow-theme="pixel"]) #glow-workspace-menu{
  background:var(--glow-pixel-paper);
  border:2px solid var(--glow-pixel-ink);
  box-shadow:3px 3px 0 var(--glow-pixel-shadow);
  clip-path:${corners};
}
:host([data-glow-theme="pixel"]) .ph-btn.sec{background:var(--glow-pixel-butter);color:var(--wht)}
:host([data-glow-theme="pixel"]) .mdt-src-line.hl{background:rgba(243,230,196,.85) !important}
@keyframes glow-pixel-orbit{to{transform:rotate(360deg)}}
@keyframes glow-pixel-shimmer{to{background-position:0 0,0 0}}
@media (max-height:520px){
  :host([data-glow-theme="pixel"]) #mdt-root.open::before{height:28px}
  :host([data-glow-theme="pixel"]) .mdt-guide-mark{
    width:42px !important;height:42px !important;
    margin-bottom:6px !important;
    box-shadow:2px 2px 0 var(--glow-pixel-shadow);
  }
  :host([data-glow-theme="pixel"]) .mdt-guide-mark > div{font-size:22px !important}
  :host([data-glow-theme="pixel"]) .mdt-guide-name{font-size:15px !important}
  :host([data-glow-theme="pixel"]) .mdt-guide-card{
    justify-content:flex-start !important;
    overflow:auto;
    padding-top:6px !important;
  }
}
@media (prefers-reduced-motion:reduce){
  :host([data-glow-theme="pixel"]) .ph-progress::before,
  :host([data-glow-theme="pixel"]) [aria-busy="true"]::after,
  :host([data-glow-theme="pixel"]) :is(.mdt-src-code-empty,.mdt-app-empty,.mdt-plugin-empty){animation:none}
}
`;
}

/**
 * MobiDevTools v3 — Icon paths
 *
 * Pure data: SVG path strings for the tab bar and the floating action button.
 * Encoding convention recognised by the svg() helper in contentScript.js:
 *
 *   "C<cx>,<cy>,<r>"            → <circle>
 *   "R<x>,<y>,<w>,<h>[,<rx>]"   → <rect>
 *   otherwise                   → <path d="…">
 *
 * Public API (assigned to modules.MDT_ICONS):
 *   TABS — array of { id, label, icon[] } describing each top-bar tab
 *   FAB  — array of path strings for the floating action button (re-open)
 */
"use strict";

(function () {
  if (modules.MDT_ICONS) return;

  modules.MDT_ICONS = {
    TABS: [
      { id: "elements",  label: "Elements",    icon: ["M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 0-2-2z", "M9 22V12h6v10"] },
      { id: "console",   label: "Console",     icon: ["M4 17L10 11 4 5", "M12 19H20"] },
      { id: "sources",   label: "Sources",     icon: ["M14 2H6a2 2 0 0 0-2 2v16c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V8l-6-6z", "M14 3v5h5"] },
      { id: "network",   label: "Network",     icon: ["M5 12.55a11 11 0 0 1 14.08 0", "M1.42 9a16 16 0 0 1 21.16 0", "M8.53 16.11a6 6 0 0 1 6.95 0", "C12,21,1"] },
      { id: "perf",      label: "Performance", icon: ["M12 20V10", "M18 20V4", "M6 20v-4"] },
      { id: "storage",   label: "Application", icon: ["R2,2,20,8,2", "R2,14,20,8,2", "M6 6h.01M6 18h.01"] },
      { id: "ua",        label: "Device",      icon: ["R5,2,14,20,2", "M12 18h.01"] },
      { id: "guide",     label: "Guide",       icon: ["C12,12,10", "M12 16v-4", "M12 8h.01"] }
    ],
    /* Code-brackets icon (replaces the legacy shield from < 3.6) */
    FAB: ["M16 18l6-6-6-6", "M8 6l-6 6 6 6"]
  };
})();

const glowSurfaceSelector = "mobidevtools-host,mobidevtools-plugin-layer,glow-page-spacer,glow-context-menu";

function installPageMenuShortcut() {
  window.addEventListener("keydown", event => {
    if (event.isTrusted && pageMenu && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      pageMenu();
      return;
    }
    if (!event.isTrusted || event.repeat || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey ||
        event.code !== "KeyG" || event.composedPath().some(node => node.matches?.("input,textarea,select") || node.isContentEditable)) return;
    event.preventDefault();
    event.stopPropagation();
    if (pageMenu) pageMenu();
    else showPageMenu(document.body || document.documentElement);
  }, true);
}

let pageMenu;

function showPageMenu(target, x, y) {
  if (!document.documentElement || pageMenu) return;
  const host = document.createElement("glow-context-menu");
  host.dataset.glowTheme = glowTheme;
  host.style.setProperty("all", "initial", "important");
  host.style.setProperty("display", "contents", "important");
  const shadow = host.attachShadow({ mode: "closed" });
  const scope = new AbortController();
  const signal = scope.signal;
  const previousFocus = document.activeElement;

  installStyle(shadow, `
    :host { --bg:#1e1e1e; --bg1:#252526; --bg2:#2d2d2d; --bg3:#333; --acc:#569cd6;
      --wht:#e1e1e1; --dim:#a1a1a1; --bdr:#ffffff21; }
    ${glowThemeCSS()}
    * { box-sizing:border-box; }
    .frame { position:fixed; z-index:2147483647; isolation:isolate;
      padding:max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right))
        max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left)); }
    .dismiss { position:absolute; inset:0; background:#0002; touch-action:none; }
    .card { position:absolute; display:flex; flex-direction:column; width:192px; margin:0;
      overflow:hidden; overscroll-behavior:contain; color:var(--wht); background:var(--bg);
      border:1px solid var(--bdr); border-top:2px solid var(--acc); border-radius:12px;
      box-shadow:0 12px 44px #0005, 0 2px 8px #0004; color-scheme:var(--glow-scheme, dark);
      font:500 14px/1.3 system-ui,sans-serif; -webkit-text-size-adjust:100%; }
    .head { display:flex; align-items:center; justify-content:space-between; gap:6px;
      padding:2px 4px 2px 12px; flex:none; background:var(--bg1); border-bottom:1px solid var(--bdr); }
    .context { min-width:0; overflow:hidden; }
    .title { display:block; font-weight:700; }
    .target { display:block; color:var(--dim); font:11px/1.3 ui-monospace,monospace;
      overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .quick { display:flex; }
    button, a { appearance:none; -webkit-appearance:none; color:inherit; background:transparent; border:0;
      font:inherit; text-decoration:none; cursor:pointer; touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
    .quick button { min-height:44px; width:40px; padding:0; display:grid; place-items:center; border-radius:6px; }
    svg { width:17px; height:17px; flex:none; color:var(--acc); }
    button:focus-visible, a:focus-visible { outline:2px solid var(--acc); outline-offset:-2px; }
    @media (hover:hover) { button:hover, a:hover { background:var(--bg3); } }
    button:active, a:active { background:var(--bg3); }
    .list { min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:4px; }
    .row { display:flex; width:100%; min-height:44px; align-items:center; gap:11px; padding:5px 9px;
      border-radius:6px; text-align:left; }
    .sep { height:1px; margin:4px 5px; background:var(--bdr); }
    .footer { flex:none; padding:3px 4px; border-top:1px solid var(--bdr); background:var(--bg1); }
    .footer .row { color:var(--acc); font-weight:700; }
    .feedback { flex:none; margin:0; padding:5px 12px; color:var(--wht); font-size:11px; }
    .feedback:empty { display:none; }
  `);
  function part(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }
  function icon(paths) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    for (const data of paths) {
      const node = document.createElementNS(ns, data.startsWith("C") ? "circle" : data.startsWith("R") ? "rect" : "path");
      if (data.startsWith("C")) {
        const [cx, cy, r] = data.slice(1).split(",");
        node.setAttribute("cx", cx); node.setAttribute("cy", cy); node.setAttribute("r", r);
      } else if (data.startsWith("R")) {
        const [x, y, width, height, rx] = data.slice(1).split(",");
        node.setAttribute("x", x); node.setAttribute("y", y);
        node.setAttribute("width", width); node.setAttribute("height", height);
        if (rx) node.setAttribute("rx", rx);
      } else node.setAttribute("d", data);
      svg.append(node);
    }
    return svg;
  }
  const frame = part("div", "frame");
  const backdrop = part("div", "dismiss");
  const card = part("div", "card");
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", "Glow page actions");
  frame.append(backdrop, card);
  const head = part("div", "head");
  const context = part("div", "context");
  const description = target?.localName + (target?.id ? "#" + target.id : "");
  context.append(part("span", "title", "Glow"), part("span", "target", description));
  const quick = part("div", "quick");
  head.append(context, quick);
  const feedback = part("p", "feedback");
  feedback.setAttribute("role", "status");
  const list = part("div", "list");
  const footer = part("div", "footer");
  card.append(head, feedback, list, footer);

  function close(restoreFocus = true) {
    scope.abort();
    host.remove();
    if (pageMenu === close) pageMenu = null;
    if (restoreFocus && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  }
  function addAction(parent, label, paths, action, id, iconOnly = false) {
    const button = part("button", iconOnly ? "" : "row");
    button.type = "button";
    button.dataset.action = id;
    button.append(icon(paths));
    if (iconOnly) {
      button.title = label;
      button.setAttribute("aria-label", label);
    } else button.append(document.createTextNode(label));
    button.addEventListener("click", event => { if (event.isTrusted) action(); });
    parent.append(button);
    return button;
  }

  if (typeof navigator.clipboard?.writeText === "function") {
    addAction(quick, "Copy page address", ["M8 8h12v12H8z", "M16 4H4v12"], async () => {
      try { await navigator.clipboard.writeText(location.href); feedback.textContent = "Page address copied"; }
      catch { feedback.textContent = "Safari blocked clipboard access"; }
      place();
    }, "copy", true);
  }
  addAction(quick, "Reload page", ["M20 7v5h-5", "M20 12a8 8 0 1 0-2 5"], () => {
    close(false);
    location.reload();
  }, "reload", true);
  addAction(quick, "Dismiss menu", ["M6 6l12 12M18 6L6 18"], close, "dismiss", true);
  addAction(list, "Open Glow", modules.MDT_ICONS.FAB, () => { close(false); openGlowFromMenu({}); }, "open");

  let address = new URL(location.href), linkLabel = "Open page in new tab";
  const anchor = target?.closest("a[href]");
  if (anchor && /^https?:$/.test(anchor.protocol)) { address = new URL(anchor.href); linkLabel = "Open link in new tab"; }
  const newTab = part("a", "row");
  newTab.dataset.action = "new-tab";
  newTab.href = address.href;
  newTab.target = "_blank";
  newTab.rel = "noopener noreferrer";
  newTab.append(icon(["M13 4h7v7m0-7-9 9", "M10 5H5v14h14v-5"]), document.createTextNode(linkLabel));
  newTab.addEventListener("click", event => {
    if (!event.isTrusted) { event.preventDefault(); return; }
    setTimeout(close, 0);
  });
  list.append(newTab, part("div", "sep"));

  for (const tab of modules.MDT_ICONS.TABS.filter(tab => !["elements", "guide"].includes(tab.id))) {
    addAction(list, tab.label, tab.icon, () => { close(false); openGlowFromMenu({ tab: tab.id }); }, tab.id);
  }
  addAction(list, "Snippets", ["M5 4h14v16H5z", "M8 9h8m-8 4h6m-6 4h4"], () => {
    close(false); openGlowFromMenu({ tab: "sources", snippets: true });
  }, "snippets");
  addAction(list, "Pharos", ["M4 19h16M7 16V8m5 8V4m5 12v-5"], () => {
    close(false); openGlowFromMenu({ tab: "pharos" });
  }, "pharos");
  addAction(footer, "Inspect", ["M5 4l6 16 2-7 7-2z", "M16 3h5v5"], () => {
    close(false); openGlowFromMenu({ inspect: true, target });
  }, "inspect");

  function place() {
    const view = window.visualViewport;
    const left = view?.offsetLeft || 0, top = view?.offsetTop || 0;
    const width = view?.width || innerWidth, height = view?.height || innerHeight;
    Object.assign(frame.style, { left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
    const padding = getComputedStyle(frame);
    const minX = parseFloat(padding.paddingLeft), minY = parseFloat(padding.paddingTop);
    const right = width - parseFloat(padding.paddingRight);
    const bottom = height - parseFloat(padding.paddingBottom);
    card.style.maxWidth = Math.max(0, right - minX) + "px";
    card.style.maxHeight = Math.max(0, Math.min(352, bottom - minY)) + "px";
    const rect = card.getBoundingClientRect();
    const menuX = x == null ? (width - rect.width) / 2 : x - left + 10;
    const menuY = y == null ? (height - rect.height) / 2 : y - top + 14;
    card.style.left = Math.max(minX, Math.min(menuX, right - rect.width)) + "px";
    card.style.top = Math.max(minY, Math.min(menuY, bottom - rect.height)) + "px";
  }
  backdrop.addEventListener("click", () => close());
  for (const type of ["click", "pointerdown", "pointerup", "contextmenu", "keydown", "keyup"]) {
    shadow.addEventListener(type, event => event.stopPropagation());
  }
  card.addEventListener("keydown", event => {
    if (!["Tab", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const choices = [...card.querySelectorAll("button, a[href]")];
    const current = choices.indexOf(shadow.activeElement);
    const direction = event.shiftKey || event.key === "ArrowUp" ? -1 : 1;
    const index = event.key === "Home" ? 0 : event.key === "End" ? choices.length - 1 :
      (current + direction + choices.length) % choices.length;
    event.preventDefault();
    choices[index].focus();
  });
  window.addEventListener("resize", place, { passive: true, signal });
  window.visualViewport?.addEventListener("resize", place, { passive: true, signal });
  window.visualViewport?.addEventListener("scroll", place, { passive: true, signal });
  pageMenu = close;
  shadow.append(frame);
  document.documentElement.append(host);
  place();
  // Touch users can take their finger off before choosing without triggering an action.
  if (x == null) list.querySelector("button").focus({ preventScroll: true });
}

/* Data extraction shared by the panel and either page-world distribution. */
const noGraphQLOperations = Object.freeze([]);
// GraphQL ignores BOM, whitespace, commas and line comments between tokens.
function graphQLOperationHeader(query) {
  const ignored = /(?:[\uFEFF \t\r\n,]|#[^\r\n]*)*/y;
  const name = /[_A-Za-z][_A-Za-z0-9]*/y;
  let at = 0;
  function skip() { ignored.lastIndex = at; ignored.exec(query); at = ignored.lastIndex; }
  function word() {
    name.lastIndex = at;
    const token = name.exec(query)?.[0] || "";
    at += token.length;
    return token;
  }
  skip();
  if (query[at] === "{") return { type: "query", name: "" };
  const type = word();
  if (!["query", "mutation", "subscription"].includes(type)) return null;
  skip();
  const operationName = word();
  skip();
  return ["(", "@", "{"].includes(query[at]) ? { type, name: operationName } : null;
}
function observedGraphQLOperations(body, url) {
  // Attach a label only when the request exposes a GraphQL-over-HTTP envelope.
  function operation(value) {
    if (!value || typeof value !== "object") return null;
    const query = typeof value.query === "string" ? value.query : "";
    const match = graphQLOperationHeader(query);
    const persisted = Boolean(value.extensions?.persistedQuery?.sha256Hash);
    if (!match && !persisted) return null;
    const named = typeof value.operationName === "string" ? value.operationName : match?.name;
    return { type: match?.type || "", name: /^[_A-Za-z]\w{0,127}$/.test(named || "") ? named : "", persisted };
  }
  if (body?.kind === "raw" && !body.truncated && body.data.length <= 131072 && /^\s*[\[{]/.test(body.data)) {
    try {
      const data = JSON.parse(body.data);
      const operations = (Array.isArray(data) ? data.slice(0, 10) : [data]).map(operation).filter(Boolean);
      if (operations.length) return operations;
    } catch { /* A non-JSON body may still accompany a URL query. */ }
  }
  if (!url?.includes("?")) return noGraphQLOperations;
  try {
    const params = new URL(url).searchParams;
    const found = operation({ query: params.get("query"), operationName: params.get("operationName") });
    return found ? [found] : noGraphQLOperations;
  } catch { return noGraphQLOperations; }
}

function inspectionCapabilities(view = window) {
  const timings = view.PerformanceObserver?.supportedEntryTypes || [];
  return Object.freeze({
    world: "page",
    backend: "page-api",
    performanceEntries: Object.freeze(Array.from(timings)),
    secureContext: view.isSecureContext === true,
    storageEstimate: typeof view.navigator?.storage?.estimate === "function",
    animationInspection: typeof view.Element?.prototype?.getAnimations === "function",
    debuggerProtocol: false,
    nativeAccessibilityTree: false,
  });
}

const vlqAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function sourceMapLocation(map, line, column) {
  if (map?.version !== 3 || !Array.isArray(map.sources) || typeof map.mappings !== "string" ||
      !Number.isSafeInteger(line) || line < 1 || !Number.isSafeInteger(column) || column < 0) return null;
  let file = 0, originalLine = 0, originalColumn = 0, name = 0, generated = 0, currentLine = 1;
  let best = null, fields = [], pending = 0, multiplier = 1;
  for (const char of map.mappings + ";") {
    if (char === ";" || char === ",") {
      if (multiplier !== 1 || ![0, 1, 4, 5].includes(fields.length)) return null;
      if (fields.length) {
        generated += fields[0];
        if (generated < 0) return null;
        if (fields.length > 1) {
          file += fields[1]; originalLine += fields[2]; originalColumn += fields[3];
          if (fields.length === 5) name += fields[4];
          if (file < 0 || originalLine < 0 || originalColumn < 0) return null;
        }
        if (currentLine === line) {
          if (generated > column) return best;
          best = fields.length > 1 && typeof map.sources[file] === "string"
            ? { file: map.sources[file], line: originalLine + 1, column: originalColumn + 1,
              content: map.sourcesContent?.[file], name: fields.length === 5 ? map.names?.[name] : undefined }
            : null;
        }
      }
      fields = [];
      if (char === ";") {
        if (currentLine === line) return best;
        currentLine++;
        generated = 0;
      }
      continue;
    }
    const digit = vlqAlphabet.indexOf(char);
    if (digit < 0 || multiplier > 32 ** 5 || fields.length >= 5) return null;
    pending += (digit % 32) * multiplier;
    if (digit < 32) {
      fields.push(Math.floor(pending / 2) * (pending % 2 ? -1 : 1));
      pending = 0; multiplier = 1;
    } else multiplier *= 32;
  }
  return null;
}

function summarizeHar(document, origin) {
  if (!Array.isArray(document?.log?.entries)) throw new Error("This file does not contain a HAR request log.");
  const rows = document.log.entries.slice(0, 1500).map(entry => {
    const method = typeof entry?.request?.method === "string" ? entry.request.method.slice(0, 25) : "";
    const status = entry?._glow?.statusUnavailable ? null : entry?.response?.status;
    const duration = Number.isFinite(entry?.time) && entry.time >= 0 ? entry.time : null;
    let route = "";
    try {
      const url = new URL(entry.request.url);
      if (["http:", "https:", "ws:", "wss:"].includes(url.protocol)) route = (url.origin === origin ? "" : url.origin) + url.pathname.slice(0, 512);
    } catch {}
    return { route, method, status, duration };
  });
  return { rows, omitted: Math.max(0, document.log.entries.length - rows.length) };
}

/* Window layout only. Panel nodes and their inspection state have one owner. */
const workspaceStorageKey = "glow:landscape-workspace";
const workspacePresets = {
  "Page and styles": { main: "elements", dock: "right" },
  "Source debugging": { main: "sources", side: "network", bottom: "console", dock: "bottom" },
  "Request analysis": { main: "network", side: "sources", dock: "bottom" },
  "Performance analysis": { main: "perf", side: "network", dock: "bottom" },
  "Components and state": { main: "react", side: "state", dock: "bottom" },
};

function normalizeWorkspace(data = {}) {
  const id = value => typeof value === "string" && /^[a-z][\w-]{0,63}$/i.test(value) ? value : "";
  const ratio = (value, fallback) => Number.isFinite(value) ? Math.max(.25, Math.min(.75, value)) : fallback;
  const main = id(data?.main), side = id(data?.side), bottom = id(data?.bottom);
  return {
    main, side: side === main ? "" : side, bottom: bottom === side || bottom === main ? "" : bottom,
    sideCollapsed: data?.sideCollapsed === true, bottomCollapsed: data?.bottomCollapsed === true,
    dock: ["left", "right", "bottom"].includes(data?.dock) ? data.dock : "bottom",
    columns: ratio(data?.columns, .57), rows: ratio(data?.rows, .58),
    height: Number.isFinite(data?.height) ? Math.max(0, data.height) : 0,
  };
}

function workspaceLandscape(layoutWidth, layoutHeight, visualWidth = layoutWidth) {
  return layoutWidth > layoutHeight && layoutWidth >= 640 && visualWidth >= 560;
}

function createWorkspace({ root, grid, tools, panels, available, title, onLayout, placeMenu, outside }) {
  const saved = readSession(workspaceStorageKey, {});
  let state = normalizeWorkspace(saved?.layout);
  let presetHistory = [];
  try { presetHistory = JSON.parse(localStorage.getItem(workspaceStorageKey + ":presets")) || []; } catch {}
  const customLayouts = new Map();
  if (Array.isArray(presetHistory)) {
    for (const item of presetHistory.slice(0, 8)) {
      if (typeof item?.name === "string" && item.name.length <= 40) customLayouts.set(item.name, normalizeWorkspace(item.layout));
    }
  }
  function savePresets() {
    try {
      localStorage.setItem(workspaceStorageKey + ":presets",
        JSON.stringify([...customLayouts].map(([name, layout]) => ({ name, layout }))));
    } catch { /* Keep saved layouts in memory if web storage is unavailable. */ }
  }
  let enabled = false;
  let maximized = "";
  let visiblePanels = new Set();
  const headers = new Map();
  const button = document.createElement("button");
  button.id = "glow-workspace-button";
  button.type = "button";
  button.textContent = "◫";
  button.title = "Landscape workspace";
  button.setAttribute("aria-label", button.title);
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  tools.prepend(button);

  const menu = document.createElement("div");
  menu.id = "glow-workspace-menu";
  menu.setAttribute("role", "dialog");
  menu.setAttribute("aria-label", "Landscape workspace");
  let dismiss;
  let selectedMain = "";
  let selectors = [];
  const persist = () => writeSession(workspaceStorageKey, { layout: state });

  function action(label, run) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "mdt-tbtn";
    el.textContent = label;
    el.addEventListener("click", run);
    return el;
  }
  function field(label, name, run) {
    const row = document.createElement("label");
    const select = document.createElement("select");
    select.id = "glow-workspace-" + name;
    row.append(label, select);
    menu.append(row);
    select.addEventListener("change", () => run(select.value));
    selectors.push([name, select]);
    return select;
  }
  function options(select, choices, value) {
    select.replaceChildren(...choices.map(([key, description]) => new Option(description, key)));
    select.value = value;
  }
  function updateMenu() {
    if (!menu.isConnected) return;
    const ids = available();
    const panels = ids.map(id => [id, title(id)]);
    for (const [name, select] of selectors) {
      if (name === "dock") select.value = state.dock;
      if (name === "main") options(select, panels, selectedMain);
      if (name === "side" || name === "bottom") {
        const other = state[name === "side" ? "bottom" : "side"];
        options(select, [["", "Closed"], ...panels.filter(([id]) => id !== selectedMain && id !== other)], state[name]);
      }
    }
    for (const slot of ["side", "bottom"]) {
      const control = menu.querySelector('[data-toggle="' + slot + '"]');
      control.disabled = !state[slot] || !ids.includes(state[slot]);
      control.textContent = (state[slot + "Collapsed"] ? "Expand" : "Collapse") + (slot === "side" ? " side" : " bottom");
    }
    menu.querySelector('[data-control="restore"]').disabled = !maximized;
    const custom = menu.querySelector("#glow-workspace-custom");
    options(custom, [["", "Choose…"], ...[...customLayouts.keys()].map(name => [name, name])], custom.value);
    menu.querySelector('[data-control="delete"]').disabled = !custom.value;
  }
  function change(patch, main = selectedMain) {
    state = normalizeWorkspace({ ...state, ...patch, main });
    persist();
    onLayout(main);
    updateMenu();
  }
  function buildMenu() {
    menu.replaceChildren();
    selectors = [];
    const dock = field("Dock workspace", "dock", value => change({ dock: value }));
    options(dock, [["bottom", "Bottom"], ["left", "Left"], ["right", "Right"]], state.dock);
    field("Main panel", "main", value => onLayout(value));
    field("Side panel", "side", value => { maximized = ""; change({ side: value, sideCollapsed: false }); });
    field("Bottom panel", "bottom", value => { maximized = ""; change({ bottom: value, bottomCollapsed: false }); });
    const preset = field("Preset", "preset", value => {
      if (!value) return;
      const layout = workspacePresets[value];
      maximized = "";
      const ids = available();
      change({ ...normalizeWorkspace(layout), height: state.height },
        ids.includes(layout.main) ? layout.main : ids.find(id => id === "elements") || selectedMain);
    });
    options(preset, [["", "Choose…"], ...Object.keys(workspacePresets)
      .filter(name => available().includes(workspacePresets[name].main)).map(name => [name, name])], "");
    const actions = document.createElement("div");
    actions.className = "glow-workspace-actions";
    for (const slot of ["side", "bottom"]) {
      const control = action("", () => {
        if (maximized === state[slot]) maximized = "";
        change({ [slot + "Collapsed"]: !state[slot + "Collapsed"] });
      });
      control.dataset.toggle = slot;
      actions.append(control);
    }
    const restore = action("Restore panes", () => { maximized = ""; onLayout(); updateMenu(); });
    restore.dataset.control = "restore";
    const custom = field("Saved layouts", "custom", value => {
      const layout = customLayouts.get(value);
      if (!layout) return;
      maximized = "";
      change(layout, available().includes(layout.main) ? layout.main : selectedMain);
    });
    const nameRow = document.createElement("label");
    const name = document.createElement("input");
    name.id = "glow-workspace-preset-name";
    name.placeholder = "Preset name";
    name.maxLength = 40;
    nameRow.append("Save current as", name);
    menu.append(nameRow);
    const save = action("Save layout", () => {
      const key = name.value.trim();
      if (!key || (!customLayouts.has(key) && customLayouts.size >= 8)) return;
      customLayouts.set(key, normalizeWorkspace({ ...state, main: selectedMain }));
      savePresets();
      updateMenu();
      custom.value = key;
      updateMenu();
    });
    save.disabled = true;
    name.addEventListener("input", () => {
      const key = name.value.trim();
      save.disabled = !key || (!customLayouts.has(key) && customLayouts.size >= 8);
      save.title = customLayouts.size >= 8 ? "Eight layouts saved. Use an existing name to replace one." : "";
    });
    const remove = action("Delete saved layout", () => {
      customLayouts.delete(custom.value);
      savePresets();
      custom.value = "";
      updateMenu();
      name.dispatchEvent(new Event("input"));
    });
    remove.dataset.control = "delete";
    actions.append(restore, save, remove);
    menu.append(actions);
  }
  function closeMenu() { dismiss?.(); }
  button.addEventListener("click", () => {
    if (menu.isConnected) { closeMenu(); return; }
    buildMenu();
    const rect = button.getBoundingClientRect();
    placeMenu(menu, rect.right - 310, rect.bottom);
    updateMenu();
    button.setAttribute("aria-expanded", "true");
    dismiss = outside(menu, () => {
      menu.remove();
      button.setAttribute("aria-expanded", "false");
      dismiss = null;
    }, button);
  });

  function headerFor(panel, id) {
    if (headers.has(id)) return headers.get(id);
    const bar = document.createElement("div");
    bar.className = "glow-pane-header";
    const label = document.createElement("span");
    label.textContent = title(id);
    const move = action("↔", () => {
      const area = panel.dataset.glowArea;
      if (area === "main") {
        const replacement = state.side || state.bottom;
        if (replacement && available().includes(replacement)) onLayout(replacement);
      } else {
        const to = area === "side" ? "bottom" : "side";
        change({ [area]: state[to], [to]: id, [area + "Collapsed"]: state[to + "Collapsed"], [to + "Collapsed"]: false });
      }
    });
    const collapse = action("−", () => {
      const slot = panel.dataset.glowArea;
      if (maximized === id) maximized = "";
      change({ [slot + "Collapsed"]: true });
    });
    collapse.title = collapse.ariaLabel = "Collapse pane";
    const expand = action("□", () => {
      maximized = maximized === id ? "" : id;
      onLayout();
      updateMenu();
    });
    const close = action("×", () => {
      const slot = panel.dataset.glowArea;
      if (maximized === id) maximized = "";
      change({ [slot]: "", [slot + "Collapsed"]: false });
    });
    close.title = close.ariaLabel = "Close pane";
    bar.append(label, move, collapse, expand, close);
    panel.prepend(bar);
    const controls = { bar, move, collapse, expand, close };
    headers.set(id, controls);
    return controls;
  }

  function applyRatios() {
    grid.style.setProperty("--glow-cols", state.columns + "fr");
    grid.style.setProperty("--glow-cols-rest", (1 - state.columns) + "fr");
    grid.style.setProperty("--glow-rows", state.rows + "fr");
    grid.style.setProperty("--glow-rows-rest", (1 - state.rows) + "fr");
  }

  function splitter(axis) {
    const handle = document.createElement("div");
    handle.id = "glow-split-" + axis;
    handle.className = "glow-splitter";
    handle.tabIndex = 0;
    handle.setAttribute("role", "separator");
    const horizontal = axis === "rows";
    handle.setAttribute("aria-orientation", horizontal ? "horizontal" : "vertical");
    handle.setAttribute("aria-label", horizontal ? "Resize bottom pane" : "Resize side pane");
    handle.setAttribute("aria-valuemin", "25");
    handle.setAttribute("aria-valuemax", "75");
    let drag, frame = 0;
    const coordinate = event => horizontal ? event.clientY : event.clientX;
    const paint = () => {
      frame = 0;
      applyRatios();
      handle.setAttribute("aria-valuenow", Math.round(state[axis] * 100));
    };
    handle.addEventListener("pointerdown", event => {
      if (drag || event.button !== 0 || !event.isPrimary) return;
      try { handle.setPointerCapture(event.pointerId); } catch { return; }
      const rect = grid.getBoundingClientRect();
      drag = { id: event.pointerId, start: coordinate(event), ratio: state[axis], size: horizontal ? rect.height : rect.width };
      event.preventDefault();
    });
    handle.addEventListener("pointermove", event => {
      if (drag?.id !== event.pointerId || !drag.size) return;
      state[axis] = Math.max(.25, Math.min(.75, drag.ratio + (coordinate(event) - drag.start) / drag.size));
      if (!frame) frame = requestAnimationFrame(paint);
    });
    function finish(event) {
      if (!drag || event && event.pointerId !== drag.id) return;
      const id = drag.id;
      drag = null;
      if (frame) cancelAnimationFrame(frame);
      paint();
      persist();
      if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    }
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) handle.addEventListener(type, finish);
    handle.addEventListener("keydown", event => {
      const previous = horizontal ? "ArrowUp" : "ArrowLeft";
      const next = horizontal ? "ArrowDown" : "ArrowRight";
      if (![previous, next, "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      state[axis] = event.key === "Home" ? .25 : event.key === "End" ? .75 :
        Math.max(.25, Math.min(.75, state[axis] + (event.key === previous ? -.04 : .04)));
      paint();
      persist();
    });
    grid.append(handle);
    return { handle, finish };
  }
  const columns = splitter("columns");
  const rows = splitter("rows");

  return {
    get enabled() { return enabled; },
    get height() { return state.height; },
    get main() { return enabled ? state.main : ""; },
    has(id) { return visiblePanels.has(id); },
    setHeight(height) { state.height = height; persist(); },
    orient(next) {
      if (enabled === next) return false;
      enabled = next;
      if (!next) { columns.finish(); rows.finish(); closeMenu(); }
      root.classList.toggle("glow-landscape", enabled);
      return true;
    },
    keepTab(id, previous) {
      if (!enabled || !id || state.main === id) return;
      if (state.side === id) { state.side = previous === id ? "" : previous; state.sideCollapsed = false; }
      if (state.bottom === id) { state.bottom = previous === id ? "" : previous; state.bottomCollapsed = false; }
      if (maximized && maximized !== id) maximized = "";
      state = normalizeWorkspace({ ...state, main: id });
      persist();
    },
    render(main, keyboardPanel) {
      selectedMain = main;
      if (enabled) root.dataset.glowDock = state.dock;
      const ids = available();
      const showMax = enabled && !keyboardPanel && (maximized === main || ids.includes(maximized));
      const side = enabled && !keyboardPanel && !state.sideCollapsed && ids.includes(state.side) && state.side !== main ? state.side : "";
      const bottom = enabled && !keyboardPanel && !state.bottomCollapsed && ids.includes(state.bottom) && state.bottom !== main ? state.bottom : "";
      const areas = enabled && keyboardPanel ? { [keyboardPanel]: "main" } : showMax ? { [maximized]: "main" } : { [main]: "main", ...(side && { [side]: "side" }), ...(bottom && { [bottom]: "bottom" }) };
      visiblePanels = new Set(Object.keys(areas));
      grid.classList.toggle("glow-with-side", Boolean(!showMax && side));
      grid.classList.toggle("glow-with-bottom", Boolean(!showMax && bottom));
      columns.handle.setAttribute("aria-valuenow", Math.round(state.columns * 100));
      rows.handle.setAttribute("aria-valuenow", Math.round(state.rows * 100));
      applyRatios();
      for (const [id, panel] of Object.entries(panels)) {
        const area = areas[id];
        panel.classList.toggle("on", Boolean(area));
        if (enabled && area) {
          const slot = id === main ? "main" : id === side ? "side" : "bottom";
          panel.dataset.glowArea = slot;
          panel.style.gridArea = area;
          const { move, collapse, expand, close } = headerFor(panel, id);
          move.hidden = slot === "main" && !side && !bottom;
          move.title = move.ariaLabel = slot === "main" ? "Swap main and secondary panels" : "Move pane to " + (slot === "side" ? "bottom" : "side");
          collapse.hidden = close.hidden = slot === "main";
          expand.textContent = showMax ? "❐" : "□";
          expand.title = expand.ariaLabel = showMax ? "Restore panes" : "Maximize pane";
        } else {
          delete panel.dataset.glowArea;
          panel.style.removeProperty("grid-area");
        }
      }
      updateMenu();
    },
    hide: closeMenu,
  };
}

const workspaceCSS = `
  #glow-workspace-button, .glow-pane-header, .glow-splitter { display:none; }
  #mdt-root.glow-landscape #glow-workspace-button {
    display:block; min-width:38px; border:0; color:var(--acc); background:transparent;
    font:18px var(--ui); cursor:pointer;
  }
  #glow-workspace-button:hover, #glow-workspace-button[aria-expanded="true"] { background:var(--bg3) !important; }
  #glow-workspace-menu {
    position:fixed; width:310px; z-index:2147483647; padding:12px; display:grid; gap:8px;
    color:var(--wht); background:var(--bg1); border:1px solid var(--bdr); border-radius:6px;
    box-shadow:0 8px 25px var(--glow-shadow, #0009); font:13px var(--ui);
  }
  #glow-workspace-menu label { display:grid; grid-template-columns:minmax(95px, 1fr) minmax(0, 1.4fr); align-items:center; gap:8px; }
  #glow-workspace-menu :is(input, select) {
    width:100%; min-height:34px; color:inherit; background:var(--bg2); border:1px solid var(--bdr);
    border-radius:4px; font:inherit; padding-inline:5px;
  }
  .glow-workspace-actions { display:flex; flex-wrap:wrap; gap:6px; }
  .glow-workspace-actions button { min-height:32px; padding:4px 8px; }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="left"],
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="right"] {
    top:var(--glow-view-top); bottom:auto; width:calc(var(--glow-view-width) * .76);
    height:var(--glow-view-full-height) !important; min-height:0; max-height:none;
    padding-top:min(env(safe-area-inset-top, 0px), calc(var(--glow-view-full-height) * .15));
  }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="left"] { padding-right:0; border-right:1px solid var(--bdr); }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="right"] {
    left:calc(var(--glow-view-left) + var(--glow-view-width) * .24); padding-left:0; border-left:1px solid var(--bdr);
  }
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="left"] #mdt-handle,
  #mdt-root.glow-landscape:not(.mdt-maximized, .glow-keyboard, .mdt-picking)[data-glow-dock="right"] #mdt-handle { display:none; }
  #mdt-root.glow-landscape #mdt-panels {
    display:grid; min-width:0; grid-template: "main" minmax(0,1fr) / minmax(0,1fr);
  }
  #mdt-root.glow-landscape #mdt-panels.glow-with-side {
    grid-template: "main column side" minmax(0,1fr) / minmax(0,var(--glow-cols)) 14px minmax(0,var(--glow-cols-rest));
  }
  #mdt-root.glow-landscape #mdt-panels.glow-with-bottom {
    grid-template: "main" minmax(0,var(--glow-rows)) "row" 14px "bottom" minmax(0,var(--glow-rows-rest)) / minmax(0,1fr);
  }
  #mdt-root.glow-landscape #mdt-panels.glow-with-side.glow-with-bottom {
    grid-template: "main column side" minmax(0,var(--glow-rows)) "row row row" 14px "bottom bottom bottom" minmax(0,var(--glow-rows-rest))
      / minmax(0,var(--glow-cols)) 14px minmax(0,var(--glow-cols-rest));
  }
  #mdt-root.glow-landscape #mdt-panels > .mdt-panel { min-width:0; }
  #mdt-root.glow-landscape .glow-pane-header {
    display:flex; flex:none; min-height:30px; align-items:center; gap:2px; padding-inline:8px 3px;
    background:var(--bg1); border-bottom:1px solid var(--bdr); font:12px var(--ui);
  }
  .glow-pane-header > span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .glow-pane-header > button { min-width:30px; height:29px; padding:0; font-size:15px; }
  .glow-pane-header > button[hidden] { display:none; }
  #mdt-root.glow-landscape .glow-with-side #glow-split-columns,
  #mdt-root.glow-landscape .glow-with-bottom #glow-split-rows { display:grid; place-items:center; background:var(--bg1); touch-action:none; user-select:none; }
  #glow-split-columns { grid-area:column; cursor:col-resize; }
  #glow-split-rows { grid-area:row; cursor:row-resize; }
  .glow-splitter::after { content:""; background:var(--bdr); pointer-events:none; }
  #glow-split-columns::after { width:2px; height:100%; }
  #glow-split-rows::after { height:2px; width:100%; }
  .glow-splitter:hover::after, .glow-splitter:focus-visible::after, .glow-splitter:active::after { background:var(--acc); }
  #mdt-root.glow-landscape #mdt-net-detail-tabs { overflow-x:auto; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel.on {
    display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); grid-template-rows:auto auto auto auto minmax(0,1fr) auto;
  }
  #mdt-root.glow-landscape #p-network.glow-wide-panel:not(:has(#mdt-net-detail.on)) { grid-template-columns:minmax(0,1fr) 0; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel > :not(#mdt-net-detail) { grid-column:1; min-width:0; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel > .glow-pane-header { grid-column:1 / -1; }
  #mdt-root.glow-landscape #p-network.glow-wide-panel > #mdt-net-detail.on {
    grid-column:2; grid-row:2 / -1; max-height:none; min-width:0; border-top:none; border-left:1px solid var(--bdr);
  }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-split { flex-direction:row; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-tree { min-width:0; min-height:0; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-side {
    height:auto; width:0; border:0; max-height:none; max-width:calc(100% - 146px);
  }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-side.on {
    width:var(--glow-style-width, 48%); height:auto; border-left:1px solid var(--bdr);
  }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-gutter { width:14px; height:auto; margin:0; border:0; cursor:col-resize; justify-content:center; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel #mdt-dom-gutter .mdt-grip { width:2px; height:100%; }
  #mdt-root.glow-landscape #p-elements.glow-wide-panel .mdt-splitting * { cursor:col-resize !important; }
  #mdt-root.glow-landscape #p-storage.glow-wide-panel #mdt-app-nav { width:min(180px, 35%); }
  #mdt-root.glow-landscape #p-storage.glow-wide-panel #mdt-app-mob-toggle { display:none; }
  #mdt-root.glow-landscape #mdt-perf-scroll { grid-template-columns:repeat(auto-fit, minmax(min(100%, 235px), 1fr)); display:grid; align-content:start; }
  .glow-har-compare { position:fixed; z-index:2147483647; width:475px; padding:12px; border:1px solid var(--bdr);
    border-radius:6px; background:var(--bg1); color:var(--wht); font:13px var(--ui); }
  .glow-har-compare label { display:block; margin-bottom:8px; }
  .glow-har-compare input { display:block; color:inherit; max-width:100%; margin-top:6px; }
  .glow-dom-diagnostics { flex:1; overflow:auto; padding:8px; }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel #mdt-src-split { flex-direction:row; }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel :is(#mdt-src-nav,#mdt-src-dbg) {
    height:auto !important; max-height:none !important; width:min(185px, 26%) !important;
  }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel :is(#mdt-src-nav,#mdt-src-dbg).collapsed { width:0 !important; }
  #mdt-root.glow-landscape #p-sources.glow-wide-panel #mdt-src-editor-wrap { min-width:0; }
  .glow-observed-timeline { grid-column:1 / -1; }
  #mdt-root.glow-landscape .glow-observed-timeline { grid-row:1; }
  .glow-timeline-list { display:grid; gap:4px; max-height:230px; overflow:auto; }
  .glow-timeline-row { display:grid; grid-template-columns:minmax(118px,1fr) minmax(60px,2fr); gap:6px; align-items:center; }
  .glow-timeline-row > span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .glow-timeline-row i { display:block; height:8px; background:var(--acc); border-radius:2px; }
  .glow-timeline-track { background:var(--bg3); }
  .glow-observed-timeline select { background:var(--bg2); color:var(--wht); border:1px solid var(--bdr); margin-block:4px; }
`;

function installPageHooks() {
/* Page-world diagnostic hooks adapted from MobiDevTools 4.5.2 (MIT). */
"use strict";

(function () {
  if (modules.__MDT_HOOKS__) return;

  const W = window;
  const methodHooks = createMethodHooks();
  let scope;
  let flushTimer;
  let dropped = 0;
  const maxQueue = 1500;
  const maxBeforeOpen = 500;

  const H = modules.__MDT_HOOKS__ = {
    version: 4,
    supported: true,
    early: document.readyState === "loading",
    installedAt: Date.now(),
    buffer: [],
    subs: new Set(),
    listenerTracking: false,
    subscribe(fn) {
      this.subs.add(fn);
      const b = this.buffer; this.buffer = [];
      if (dropped) {
        b.unshift({ kind: "console", level: "info", args: [`Earlier console records omitted (${dropped}).`], ts: Date.now() });
        dropped = 0;
      }
      b.forEach((r) => { try { fn(r); } catch (e) {} });
      return () => this.subs.delete(fn);
    },
    flush,
    listenersFor() { return null; },
    unwrap
  };
  function unwrap(value) { return value; }

  /* Records are delivered to the panel in batches, after the page's current
     task: the page never waits for MobiDevTools to render anything. */
  let queued = [];
  function flush() {
    clearTimeout(flushTimer);
    flushTimer = null;
    const batch = queued;
    queued = [];
    if (dropped) {
      batch.unshift({ kind: "console", level: "info", args: [`Console capture skipped ${dropped} records during a burst.`], ts: Date.now() });
      dropped = 0;
    }
    for (const record of batch) for (const fn of H.subs) {
      try { fn(record); } catch {}
    }
  }
  function emit(record) {
    if (!hooksEnabled) return;
    record.ts = Date.now();
    const live = H.subs.size > 0;
    const records = live ? queued : H.buffer;
    const limit = live ? maxQueue : maxBeforeOpen;
    if (records.length >= limit) {
      const trim = Math.ceil(limit / 8);
      records.splice(0, trim);
      dropped += trim;
    }
    records.push(record);
    if (live && flushTimer == null) flushTimer = setTimeout(flush, 24);
  }

  /* Page frames of the current stack (sandbox frames removed). */
  function callerStack() {
    let s = "";
    try { s = new Error().stack || ""; } catch (e) {}
    return cleanFrames(s);
  }
  function cleanFrames(s) {
    return String(s || "").split("\n").filter((l) => l && !/(?:moz|safari-web|chrome)-extension:\/\//.test(l)).join("\n");
  }
  /* The Error is created on the hot path (cheap); turning it into a string
     is deferred until the panel actually needs the location. */
  function lazyStack(rec, err) {
    Object.defineProperty(rec, "stack", {
      configurable: true, enumerable: true,
      get() { const s = cleanFrames(err.stack); Object.defineProperty(rec, "stack", { value: s, enumerable: true }); return s; }
    });
    return rec;
  }

  /* ── console ─────────────────────────────────────────────────────── */
  const pc = W.console;
  const counts = Object.create(null);
  const timers = Object.create(null);
  const label = a => a === undefined ? "default" : a && (typeof a === "object" || typeof a === "function") ? "(object label)" : String(a);

  function onConsole(method, args, err) {
    const E = (rec) => emit(lazyStack(rec, err));
    switch (method) {
      case "count": {
        const l = label(args[0]); counts[l] = (counts[l] || 0) + 1;
        return E({ kind: "console", level: "log", method, args: [l + ": " + counts[l]] });
      }
      case "countReset": { counts[label(args[0])] = 0; return; }
      case "time": {
        const l = label(args[0]);
        if (l in timers) return E({ kind: "console", level: "warn", method, args: ["Timer “" + l + "” already exists"] });
        timers[l] = performance.now(); return;
      }
      case "timeLog": case "timeEnd": {
        const l = label(args[0]);
        if (!(l in timers)) return E({ kind: "console", level: "warn", method, args: ["Timer “" + l + "” does not exist"] });
        const ms = performance.now() - timers[l];
        if (method === "timeEnd") delete timers[l];
        return E({ kind: "console", level: "log", method, args: [l + ": " + ms.toFixed(3) + " ms" + (method === "timeEnd" ? " - timer ended" : "")].concat(args.slice(1)) });
      }
      case "assert": {
        if (args[0]) return;
        return E({ kind: "console", level: "error", method, args: ["Assertion failed:"].concat(args.slice(1)) });
      }
      case "clear": return emit({ kind: "clear" });
      case "group": case "groupCollapsed":
        return E({ kind: "console", level: "log", method, group: method === "group" ? "start" : "startCollapsed", args: args.length ? args : ["console.group"] });
      case "groupEnd": return E({ kind: "console", level: "log", method, group: "end", args: [] });
      case "trace": return E({ kind: "console", level: "log", method, args: args.length ? args : ["console.trace()"], showStack: true });
      case "table": return E({ kind: "console", level: "log", method, table: true, args });
      case "dir": case "dirxml": return E({ kind: "console", level: "log", method, expand: true, args });
      case "debug": return E({ kind: "console", level: "debug", method, args });
      case "info": case "warn": case "error":
        return E({ kind: "console", level: method, method, args });
      default: return E({ kind: "console", level: "log", method, args });
    }
  }

  function installConsole() {
    const methods = ["log", "info", "warn", "error", "debug", "trace", "dir", "dirxml", "table", "group",
      "groupCollapsed", "groupEnd", "assert", "count", "countReset", "time", "timeLog", "timeEnd", "clear"];
    for (const method of methods) methodHooks.wrap(pc, method, original => function (...args) {
      const result = Reflect.apply(original, this, args);
      if (hooksEnabled) {
        try { onConsole(method, args, new Error()); } catch {}
      }
      return result;
    });
  }

  /* ── errors ──────────────────────────────────────────────────────── */
  function installErrors(signal) {
  window.addEventListener("error", (ev) => {
    const t = ev.target;
    if (t && t !== window && t.nodeType === 1) {
      const tag = (t.tagName || "").toLowerCase();
      if (/^(img|script|link|audio|video|iframe|source|embed|object|track|input)$/.test(tag)) {
        emit({ kind: "resource-error", tag, url: t.currentSrc || t.src || t.href || "" });
      }
      return;
    }
    const err = unwrap(ev.error);
    let stack = "";
    try { stack = (err && err.stack) || ""; } catch (e) {}
    emit({ kind: "error", message: ev.message || "Error", file: ev.filename || "", line: ev.lineno || 0, col: ev.colno || 0, error: err, stack });
  }, { capture: true, signal });

  window.addEventListener("unhandledrejection", (ev) => {
    const r = unwrap(ev.reason);
    let msg = "", stack = "";
    try {
      if (r && typeof r === "object" && "message" in r) { msg = (r.name ? r.name + ": " : "") + r.message; stack = r.stack || ""; }
      else msg = String(r);
    } catch (e) { msg = "(unreadable reason)"; }
    emit({ kind: "rejection", message: msg, reason: r, stack });
  }, { signal });

  document.addEventListener("securitypolicyviolation", (ev) => {
    emit({ kind: "csp", directive: ev.violatedDirective || ev.effectiveDirective || "", blocked: ev.blockedURI || "",
           file: ev.sourceFile || "", line: ev.lineNumber || 0, sample: ev.sample || "" });
  }, { capture: true, signal });
  }

  /* ── addEventListener tracking ───────────────────────────────────── */
  const registrations = new WeakMap();
  const ETP = W.EventTarget.prototype;
  let removeNative = ETP.removeEventListener;
  let trackedStacks = 0;

  function describeOptions(options) {
    if (typeof options === "boolean") return { capture: options };
    if (options == null) return { capture: false };
    // Reading an accessor after the native call can run site code a second time.
    // Track plain dictionaries and leave other option objects to WebKit.
    if (typeof options !== "object") return null;
    const proto = Object.getPrototypeOf(options);
    if (proto !== null && proto !== Object.prototype) return null;
    const data = Object.getOwnPropertyDescriptors(options);
    if (["capture", "once", "passive", "signal"].some(key => data[key] && !("value" in data[key]))) return null;
    return { capture: Boolean(data.capture?.value), once: Boolean(data.once?.value),
      passive: data.passive ? Boolean(data.passive.value) : null, signal: data.signal?.value };
  }

  function trackable(target) {
    if (mountingPanel) return false;
    if (target?.closest?.(glowSurfaceSelector)) return false;
    if (target instanceof Node && target.getRootNode().host?.matches(glowSurfaceSelector)) return false;
    return true;
  }

  function installListenerTracking() {
    const addition = methodHooks.wrap(ETP, "addEventListener", original => function (type, listener, options) {
      const result = Reflect.apply(original, this, arguments);
      if (!hooksEnabled || typeof type !== "string" || !listener) return result;
      try {
        if (!trackable(this)) return result;
        const descriptor = describeOptions(options);
        if (!descriptor || descriptor.signal?.aborted) return result;
        let list = registrations.get(this);
        if (!list) { list = []; registrations.set(this, list); }
        if (list.length < 1200 && !list.some(r => !r.signal?.aborted && r.type === type && r.listener === listener && r.capture === descriptor.capture)) {
          const where = trackedStacks++ < 5000 ? callerStack().split("\n").find(line =>
            !/(?:Error|callerStack|addEventListener)/.test(line)) || "" : "";
          list.push({ type, listener, ...descriptor, where, t: Date.now() });
        }
      } catch {}
      return result;
    });
    const removal = methodHooks.wrap(ETP, "removeEventListener", original => function (type, listener, options) {
      const result = Reflect.apply(original, this, arguments);
      try {
        const records = registrations.get(this);
        if (!records || typeof type !== "string") return result;
        const descriptor = describeOptions(options);
        if (!descriptor) return result;
        const index = records.findIndex(r => r.type === type && r.listener === listener && r.capture === descriptor.capture);
        if (index !== -1) records.splice(index, 1);
      } catch {}
      return result;
    });
    if (removal) removeNative = removal;
    H.listenerTracking = Boolean(addition);
  }

  H.listenersFor = target => (registrations.get(target) || []).filter(record => !record.signal?.aborted);
  H.removeListener = (target, record) => {
    Reflect.apply(removeNative, target, [record.type, record.listener, record.capture]);
    const records = registrations.get(target);
    const index = records?.indexOf(record) ?? -1;
    if (index !== -1) records.splice(index, 1);
  };
  H.drain = () => {
    if (flushTimer == null) return;
    clearTimeout(flushTimer);
    flush();
  };
  H.start = () => {
    if (scope) return;
    scope = new AbortController();
    installConsole();
    installErrors(scope.signal);
    installListenerTracking();
    installReduxShim();
  };
  H.stop = () => {
    methodHooks.restore();
    removeReduxShim();
    scope?.abort();
    scope = null;
    H.listenerTracking = false;
    clearTimeout(flushTimer);
    flushTimer = null;
    queued = [];
    H.buffer = [];
    dropped = 0;
    for (const key of Object.keys(counts)) delete counts[key];
    for (const key of Object.keys(timers)) delete timers[key];
  };

  /* ── State managers: Redux DevTools protocol ─────────────────────────
     Redux, Redux Toolkit, Zustand (devtools middleware), NgRx store-devtools,
     Jotai, MobX-state-tree and others report their actions to whatever
     implements window.__REDUX_DEVTOOLS_EXTENSION__. MobiDevTools implements
     it (only on sites where the user opened MobiDevTools, and never over a
     real Redux DevTools extension) and keeps the last 500 actions per store
     with their states, so the State tab can show, diff and time-travel them.
     The page's reducers and stores keep working exactly as before. */
  const STORES = H.stores = [];
  H.storeVersion = 0;
  const MAX_ACTIONS = 500;
  function newStore(name, kind) {
    const s = { id: STORES.length + 1, name: String(name || document.title || "Store"), kind, actions: [], paused: false,
                current: -1, jump: null, dispatch: null, listeners: [] };
    STORES.push(s); H.storeVersion++;
    return s;
  }
  function record(s, action, state) {
    if (!hooksEnabled || s.paused) return;
    let a = unwrap(action);
    if (typeof a === "string") a = { type: a };
    let type = "(action)";
    try { type = a && a.type != null ? String(a.type) : type; } catch (e) {}
    s.actions.push({ type, action: a, state: unwrap(state), ts: Date.now() });
    if (s.actions.length > MAX_ACTIONS) s.actions.splice(1, s.actions.length - MAX_ACTIONS);   // keep @@INIT
    s.current = -1;
    H.storeVersion++;
  }
  const JUMP = "@@MDT/JUMP_TO_STATE";
  function makeEnhancer(opts) {
    opts = unwrap(opts) || {};
    let name = ""; try { name = opts.name || ""; } catch (e) {}
    return publish(function (createStoreX) {
      const createStore = unwrap(createStoreX);
      return publish(function (reducerX, preloaded, enhancerX) {
        if (!hooksEnabled) return Reflect.apply(createStore, this, arguments);
        const reducer = unwrap(reducerX);
        const s = newStore(name || (STORES.length ? "Redux store " + (STORES.length + 1) : "Redux store"), "redux");
        const wrapped = publish(function (state, action) {
          try { if (action && action.type === JUMP) return action.state; } catch (e) {}
          return reducer(state, action);
        }, W);
        const store = unwrap(arguments.length > 2 ? createStore(wrapped, preloaded, enhancerX) : arguments.length > 1 ? createStore(wrapped, preloaded) : createStore(wrapped));
        const origDispatch = store.dispatch;
        try { record(s, { type: "@@INIT" }, store.getState()); } catch (e) {}
        store.dispatch = publish(function (action) {
          const r = origDispatch.call(store, action);
          try { if (hooksEnabled && !(action && action.type === JUMP)) record(s, action, store.getState()); } catch (e) {}
          return r;
        }, W);
        s.jump = (i) => {
          const a = new W.Object(); a.type = JUMP; a.state = s.actions[i].state;
          origDispatch.call(store, a); s.current = i; H.storeVersion++;
        };
        s.dispatch = (action) => store.dispatch(action);
        s.getState = () => unwrap(store.getState());
        return store;
      }, W);
    }, W);
  }
  function connect(optsX) {
    const opts = unwrap(optsX) || {};
    let name = ""; try { name = opts.name || ""; } catch (e) {}
    const s = newStore(name || "Store " + (STORES.length + 1), "connect");
    const conn = waive({});
    const send = (msg) => {
      let delivered = false;
      for (const listener of s.listeners.slice()) {
        try { listener(msg); delivered = true; } catch {}
      }
      if (!delivered) throw new Error("The connected store has no listener that accepted the message.");
    };
    publish(function (state) { record(s, { type: "@@INIT" }, state); }, conn, { defineAs: "init" });
    publish(function (action, state) { record(s, action, state); }, conn, { defineAs: "send" });
    publish(function (listener) {
      const l = unwrap(listener);
      if (typeof l !== "function") return publish(function () {}, W);
      s.listeners.push(l); H.storeVersion++;
      return publish(function () { const i = s.listeners.indexOf(l); if (i >= 0) { s.listeners.splice(i, 1); H.storeVersion++; } }, W);
    }, conn, { defineAs: "subscribe" });
    publish(function () { s.listeners.length = 0; H.storeVersion++; }, conn, { defineAs: "unsubscribe" });
    publish(function (m) { record(s, { type: "@@ERROR", message: String(m) }, undefined); }, conn, { defineAs: "error" });
    s.jump = (i) => {
      const json = W.JSON.stringify(s.actions[i].state);
      if (json == null) throw new Error("This action has no serializable state snapshot.");
      send({ type: "DISPATCH", payload: { type: "JUMP_TO_STATE", index: i, actionId: i }, state: json });
      s.current = i; H.storeVersion++;
    };
    s.dispatch = (action) => {
      const json = W.JSON.stringify(action);
      send({ type: "ACTION", payload: json });
    };
    return conn;
  }
  function waive(v) { return unwrap(v); }
  const globals = new Map();
  function installReduxShim() {
    try {
      if ("__REDUX_DEVTOOLS_EXTENSION__" in W || "__REDUX_DEVTOOLS_EXTENSION_COMPOSE__" in W) return;
      const extension = function (opts) { return makeEnhancer(opts); };
      Object.assign(extension, {
        connect, disconnect() {}, open() {}, notifyErrors() {}, enhancer: makeEnhancer,
      });
      const composeWith = (opts, funcs) => {
        const all = funcs.concat([makeEnhancer(opts)]);
        return value => all.reduceRight((result, fn) => fn(result), value);
      };
      const compose = (...args) => args.length === 1 && args[0] && typeof args[0] === "object" ?
        (...functions) => composeWith(args[0], functions) : composeWith({}, args);
      for (const [key, value] of Object.entries({
        __REDUX_DEVTOOLS_EXTENSION__: extension, __REDUX_DEVTOOLS_EXTENSION_COMPOSE__: compose, devToolsExtension: extension,
      })) {
        if (key in W) continue;
        Object.defineProperty(W, key, { value, configurable: true, writable: true });
        globals.set(key, value);
      }
      H.reduxShim = true;
    } catch {}
  }
  function removeReduxShim() {
    for (const [key, value] of globals) {
      try { if (Object.getOwnPropertyDescriptor(W, key)?.value === value) delete W[key]; } catch {}
    }
    globals.clear();
    H.reduxShim = false;
  }
})();

}
function mountPanel() {
/**
 * MobiDevTools v4 — Styles module
 * Split out of contentScript.js to keep it smaller.
 * Esporta modules.MDT_STYLES(IS_MOBILE, IS_IOS): string
 */
"use strict";

(function () {
  if (modules.MDT_STYLES) return;
  modules.MDT_STYLES = function (IS_MOBILE, IS_IOS) {
    return `
  :root {
    --bg:    #1e1e1e; --bg1: #252526; --bg2: #2d2d2d; --bg3: #333;
    --bdr:   rgba(255,255,255,.08);
    --acc:   #569cd6; --grn: #4ec9b0; --yel: #ce9178; --red: #f44747;
    --pur:   #c586c0; --org: #d7ba7d; --wht: #d4d4d4; --dim: #6a6a6a;
    --info:  #9cdcfe; --warn-bg: rgba(255,193,7,.06); --err-bg: rgba(244,71,71,.07);
    --mono:  'JetBrains Mono','Fira Code','Cascadia Code',Consolas,monospace;
    --ui:    system-ui,-apple-system,sans-serif;
    --tab-h: 30px; --tb-h: 28px;
    /* Mobile touch targets */
    --touch: ${IS_MOBILE ? "40px" : "28px"};
    --touch-sm: ${IS_MOBILE ? "36px" : "22px"};
  }
  ${glowThemeCSS()}
  #mdt-root,#mdt-root * { box-sizing:border-box; }
  #mdt-root {
    position:fixed; bottom:var(--glow-view-bottom, 0px); left:var(--glow-view-left, 0px); width:var(--glow-view-width, 100%);
    padding-inline:env(safe-area-inset-left, 0px) env(safe-area-inset-right, 0px);
    height:${IS_IOS ? "60dvh" : "55dvh"}; min-height:min(80dvh, var(--glow-view-min, 200px)); max-height:min(94dvh, var(--glow-view-height, 94dvh));
    background:var(--bg); border-top:1px solid var(--bdr);
    box-shadow:0 -2px 0 var(--glow-edge, #569cd640), 0 -20px 60px var(--glow-shadow, rgba(0,0,0,.9));
    font-family:var(--mono); font-size:${IS_MOBILE ? "13px" : "12px"}; color:var(--wht);
    display:flex; flex-direction:column; z-index:2147483646;
    overflow:hidden; transform:translateY(100%);
    transition:transform .13s cubic-bezier(.2,.7,.3,1);
    /* iPhone Safari: avoid toolbar overlap */
    padding-bottom:${IS_IOS ? "var(--glow-safe-bottom, env(safe-area-inset-bottom, 0px))" : "0"};
  }
  #mdt-root.open { transform:translateY(0); }
  #mdt-root:not(.open) { box-shadow:none; visibility:hidden; }
  #mdt-root:is(.mdt-maximized, .glow-source-editing):not(.mdt-picking) {
    top:var(--glow-view-top, 0px); bottom:auto;
    height:var(--glow-view-full-height, 100dvh) !important; min-height:0; max-height:none;
    padding-top:min(env(safe-area-inset-top, 0px), calc(var(--glow-view-full-height, 100dvh) * .15));
  }
  #mdt-root:is(.mdt-maximized, .glow-source-editing) #mdt-handle { display:none; }



  /* ── resize handle ── */
  #mdt-handle {
    height:${IS_MOBILE ? "28px" : "10px"}; background:var(--bg1); cursor:ns-resize; flex-shrink:0;
    touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent;
    border-bottom:1px solid var(--bdr); display:flex; align-items:center; justify-content:center;
  }
  #mdt-handle::before {
    content:''; display:block; width:${IS_MOBILE ? "64px" : "36px"}; height:${IS_MOBILE ? "5px" : "3px"};
    background:var(--dim); border-radius:3px; transition:background .15s, width .15s;
  }
  #mdt-handle:hover::before, #mdt-root.mdt-grabbing #mdt-handle::before { background:var(--acc); width:${IS_MOBILE ? "80px" : "48px"}; }
  /* while dragging only the compositor works: no hit-testing, no hover, no smooth scroll */
  #mdt-root.mdt-height-transition { transition:height .16s ease-out; }
  #mdt-root.mdt-resizing { will-change:transform; transition:none; }
  #mdt-root.mdt-resizing #mdt-panels { pointer-events:none; }

  /* ── top tabs ── */
  #mdt-topbar {
    display:flex; align-items:stretch; flex-shrink:0;
    background:var(--bg1); border-bottom:1px solid var(--bdr);
    overflow-x:auto; scrollbar-width:none; height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    -webkit-overflow-scrolling:touch;
  }
  #mdt-topbar::-webkit-scrollbar { display:none; }
  .mdt-tab {
    display:flex; align-items:center; gap:5px; padding:0 ${IS_MOBILE ? "16px" : "14px"};
    cursor:pointer; border:none; background:transparent;
    color:var(--dim); font-family:var(--ui); font-size:${IS_MOBILE ? "13px" : "12px"};
    white-space:nowrap; border-bottom:2px solid transparent;
    transition:color .15s,border-color .15s; flex-shrink:0;
    height:${IS_MOBILE ? "38px" : "var(--tab-h)"}; -webkit-tap-highlight-color:transparent;
  }
  .mdt-tab:hover { color:var(--wht); }
  .mdt-tab.on { color:var(--acc); border-bottom-color:var(--acc); }
  .mdt-tab svg { width:13px; height:13px; flex-shrink:0; }
  .mdt-badge {
    background:var(--red); color:var(--glow-on-fill, #fff); border-radius:8px; padding:0 5px;
    font-size:10px; font-weight:700; line-height:1.6; font-family:var(--ui);
    min-width:15px; text-align:center;
  }
  #mdt-minbtn {
    margin-left:auto; padding:0 ${IS_MOBILE ? "14px" : "10px"}; background:transparent; border:none;
    cursor:pointer; color:var(--dim); font-size:16px; font-weight:700; line-height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    flex-shrink:0; transition:color .15s; -webkit-tap-highlight-color:transparent;
  }
  #mdt-minbtn:hover { color:var(--acc); }
  #mdt-maxbtn {
    display:grid; place-items:center; flex-shrink:0; width:${IS_MOBILE ? "40px" : "30px"};
    padding:0; border:0; background:none; color:var(--dim); cursor:pointer; -webkit-tap-highlight-color:transparent;
  }
  #mdt-maxbtn svg { width:16px; height:16px; }
  #mdt-maxbtn:hover, #mdt-root.mdt-maximized #mdt-maxbtn { color:var(--acc); }
  #mdt-closebtn { padding:0 ${IS_MOBILE ? "16px" : "12px"}; background:transparent; border:none;
    cursor:pointer; color:var(--dim); font-size:16px; line-height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    flex-shrink:0; transition:color .15s; -webkit-tap-highlight-color:transparent;
  }
  #mdt-closebtn:hover { color:var(--red); }
  /* 4.3: tab strip scrolls, actions pinned (✕ never scrolls away on phones) */
  #mdt-topbar { overflow:visible; }
  #mdt-tabstrip { display:flex; align-items:stretch; flex:1 1 auto; min-width:0; overflow-x:auto; overflow-y:hidden;
    scrollbar-width:none; -webkit-overflow-scrolling:touch; overscroll-behavior-x:contain; }
  #mdt-tabstrip::-webkit-scrollbar { display:none; }
  #mdt-tabstrip.ovf-r { -webkit-mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent); mask-image:linear-gradient(to right,#000 calc(100% - 32px),transparent); }
  #mdt-tabstrip.ovf-l { -webkit-mask-image:linear-gradient(to left,#000 calc(100% - 32px),transparent); mask-image:linear-gradient(to left,#000 calc(100% - 32px),transparent); }
  #mdt-tabstrip.ovf-l.ovf-r { -webkit-mask-image:linear-gradient(to right,transparent,#000 32px,#000 calc(100% - 32px),transparent); mask-image:linear-gradient(to right,transparent,#000 32px,#000 calc(100% - 32px),transparent); }
  #mdt-tbactions { display:flex; align-items:stretch; flex-shrink:0; background:var(--bg1); border-left:1px solid var(--bdr); }
  #mdt-tbactions #mdt-minbtn { margin-left:0; }
  #mdt-menubtn { padding:0 ${IS_MOBILE ? "14px" : "9px"}; background:transparent; border:none; cursor:pointer;
    color:var(--dim); font-size:17px; font-weight:700; line-height:${IS_MOBILE ? "38px" : "var(--tab-h)"};
    flex-shrink:0; transition:color .15s; -webkit-tap-highlight-color:transparent; }
  #mdt-menubtn:hover, #mdt-menubtn.on { color:var(--acc); }
  .mdt-tab.mdt-tab-hidden { display:none !important; }
  .mdt-tab.mdt-dragging { opacity:.6; background:var(--bg3); cursor:grabbing; }
  #mdt-tmback { position:absolute; inset:0; z-index:2147483647; display:none; background:${IS_MOBILE ? "rgba(0,0,0,.45)" : "transparent"}; }
  #mdt-tmback.on { display:block; }
  #mdt-tabmenu { position:absolute; z-index:2147483647; display:none; flex-direction:column; background:var(--bg1); color:var(--wht);
    border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.14); font-family:var(--ui); font-size:${IS_MOBILE ? "14px" : "12px"};
    box-shadow:0 10px 32px rgba(0,0,0,.5); overflow:auto; overscroll-behavior:contain;
    ${IS_MOBILE ? "left:0; right:0; bottom:0; max-height:78%; border-radius:14px 14px 0 0; padding:6px 8px calc(10px + env(safe-area-inset-bottom));"
               : "right:6px; width:300px; max-height:72%; border-radius:8px; padding:4px;"} }
  #mdt-tabmenu.on { display:flex; }
  ${IS_MOBILE ? "#mdt-tabmenu::before { content:''; display:block; width:40px; height:4px; border-radius:2px; background:rgba(var(--glow-ink-rgb, 255,255,255),.25); margin:4px auto 8px; flex-shrink:0; }" : ""}
  .mdt-tabm-head { display:flex; align-items:center; justify-content:space-between; padding:6px 8px 6px 10px; color:var(--dim);
    font-size:11px; text-transform:uppercase; letter-spacing:.07em; flex-shrink:0; }
  .mdt-tabm-reset { background:none; border:none; color:var(--acc); cursor:pointer; font:inherit; font-size:12px; text-transform:none; letter-spacing:0; padding:4px 6px; border-radius:4px; }
  .mdt-tabm-reset:hover { background:var(--bg2); }
  .mdt-tabm-theme {
    display:flex; align-items:center; justify-content:space-between; gap:10px;
    flex-shrink:0; padding:3px 8px 7px 10px; border-bottom:1px solid var(--bdr);
  }
  .mdt-tabm-theme select {
    min-width:0; max-width:100%; min-height:${IS_MOBILE ? "44px" : "30px"}; padding:4px 7px;
    border:1px solid var(--bdr); border-radius:5px; background:var(--bg2); color:var(--wht);
    font:inherit; font-size:${IS_MOBILE ? "16px" : "12px"}; cursor:pointer;
  }
  .mdt-tabm-list { display:flex; flex-direction:column; }
  .mdt-tabm-row { display:flex; align-items:center; gap:${IS_MOBILE ? "6px" : "4px"}; min-height:${IS_MOBILE ? "48px" : "30px"}; padding:0 4px; border-radius:6px; }
  .mdt-tabm-row:hover { background:var(--bg2); }
  .mdt-tabm-row.cur .mdt-tabm-name { color:var(--acc); }
  .mdt-tabm-row.off .mdt-tabm-name { color:var(--dim); }
  .mdt-tabm-row.drag { background:var(--bg3); box-shadow:0 4px 14px rgba(0,0,0,.45); position:relative; z-index:1; }
  .mdt-tabm-grip { color:var(--dim); cursor:grab; touch-action:none; padding:${IS_MOBILE ? "12px 6px" : "4px 3px"}; font-size:${IS_MOBILE ? "15px" : "12px"}; letter-spacing:-3px; user-select:none; -webkit-user-select:none; }
  .mdt-tabm-ck { accent-color:var(--acc); width:${IS_MOBILE ? "20px" : "14px"}; height:${IS_MOBILE ? "20px" : "14px"}; margin:0 4px; cursor:pointer; flex-shrink:0; }
  .mdt-tabm-name { flex:1; min-width:0; display:flex; align-items:center; gap:6px; align-self:stretch; background:none; border:none; color:var(--wht);
    font:inherit; text-align:left; cursor:pointer; padding:0 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; -webkit-tap-highlight-color:transparent; }
  .mdt-tabm-name svg { width:${IS_MOBILE ? "16px" : "13px"}; height:${IS_MOBILE ? "16px" : "13px"}; flex-shrink:0; }
  .mdt-tabm-hint { margin-left:6px; font-size:10px; color:var(--dim); border:1px solid var(--bdr); border-radius:8px; padding:0 6px; }
  .mdt-tabm-arr { background:none; border:none; color:var(--dim); cursor:pointer; font-size:${IS_MOBILE ? "12px" : "9px"};
    width:${IS_MOBILE ? "40px" : "22px"}; height:${IS_MOBILE ? "40px" : "22px"}; border-radius:4px; flex-shrink:0; -webkit-tap-highlight-color:transparent; }
  .mdt-tabm-arr:hover:not(:disabled) { color:var(--wht); background:var(--bg3); }
  .mdt-tabm-arr:disabled { opacity:.25; cursor:default; }
  .mdt-tabm-foot { padding:8px 10px 6px; color:var(--dim); font-size:11px; border-top:1px solid var(--bdr); margin-top:4px; flex-shrink:0; }

  /* ── panels container ── */
  #mdt-panels { flex:1; overflow:hidden; display:flex; flex-direction:column; min-height:0; }
  .mdt-panel { display:none; flex:1; flex-direction:column; overflow:hidden; min-height:0; }
  .mdt-panel.on { display:flex; }

  /* ── toolbar row ── */
  .mdt-toolbar {
    display:flex; align-items:center; gap:4px; padding:3px 8px;
    background:var(--bg1); border-bottom:1px solid var(--bdr);
    flex-shrink:0; flex-wrap:wrap; min-height:var(--tb-h);
  }
  .mdt-tbinput {
    flex:1; min-width:80px; background:var(--bg2); border:1px solid var(--bdr);
    border-radius:3px; color:var(--wht); padding:2px 8px; font-size:12px;
    font-family:var(--mono); outline:none; height:${IS_MOBILE ? "28px" : "22px"};
    -webkit-appearance:none;
  }
  .mdt-tbinput:focus { border-color:var(--acc); }
  .mdt-tbinput::placeholder { color:var(--dim); }
  .mdt-tbtn {
    background:transparent; border:1px solid transparent; border-radius:3px;
    color:var(--dim); cursor:pointer; padding:2px 6px; display:flex;
    align-items:center; justify-content:center;
    height:${IS_MOBILE ? "28px" : "22px"}; min-width:${IS_MOBILE ? "28px" : "22px"};
    transition:color .15s,border-color .15s,background .15s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-tbtn:hover { color:var(--wht); border-color:var(--bdr); background:var(--bg3); }
  .mdt-tbtn.on { color:var(--acc); border-color:var(--acc); }
  .mdt-tbtn svg { width:13px; height:13px; }
  .mdt-sep { width:1px; height:16px; background:var(--bdr); flex-shrink:0; margin:0 2px; }

  /* ── filter chips ── */
  .mdt-chip {
    padding:1px 8px; border-radius:2px; cursor:pointer; border:1px solid transparent;
    background:transparent; color:var(--dim); font-size:11px; font-family:var(--ui);
    transition:all .15s; height:${IS_MOBILE ? "26px" : "20px"}; display:flex; align-items:center;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-chip:hover { color:var(--wht); }
  .mdt-chip.on { color:var(--wht); border-color:var(--bdr); background:var(--bg3); }
  .mdt-chip.error { color:var(--red) !important; }
  .mdt-chip.warn  { color:var(--yel) !important; }
  .mdt-chip.info  { color:var(--info) !important; }

  /* ══════ CONSOLE PANEL ══════ */
  #mdt-con-outer { flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0; }

  /* Settings bar (collapsible, hidden by default) */
  #mdt-con-settings {
    display:none; flex-wrap:wrap; gap:0; padding:6px 12px;
    background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0;
  }
  #mdt-con-settings.open { display:flex; }
  .mdt-con-ck {
    display:flex; align-items:center; gap:5px; padding:3px 10px 3px 0;
    font-size:11px; font-family:var(--ui); color:var(--wht); cursor:pointer;
    white-space:nowrap; min-width:${IS_MOBILE ? "100%" : "200px"};
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-con-ck input[type=checkbox] { accent-color:var(--acc); width:12px; height:12px; flex-shrink:0; cursor:pointer; }

  /* Main toolbar */
  #mdt-con-toolbar {
    display:flex; align-items:center; gap:4px; padding:2px 6px;
    background:var(--bg1); border-bottom:1px solid var(--bdr);
    flex-shrink:0; flex-wrap:nowrap; height:28px; overflow:hidden;
  }
  .mdt-con-tbtn {
    background:transparent; border:none; cursor:pointer; padding:2px 4px;
    color:var(--dim); border-radius:3px; display:flex; align-items:center;
    justify-content:center; height:22px; min-width:22px; flex-shrink:0;
    transition:color .12s,background .12s; -webkit-tap-highlight-color:transparent;
  }
  .mdt-con-tbtn:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.08); }
  .mdt-con-tbtn.on  { color:var(--acc); }
  .mdt-con-tbtn svg { width:13px; height:13px; }
  .mdt-con-sep { width:1px; height:16px; background:var(--bdr); flex-shrink:0; margin:0 2px; }
  @keyframes mdt-icon-in { from { transform:scale(.6); opacity:0; } to { transform:scale(1); opacity:1; } }
  /* Filter input */
  .mdt-con-filter-field { position:relative; display:flex; flex:1; min-width:60px; }
  .mdt-con-filter-field svg { position:absolute; width:12px; height:12px; left:6px; top:50%; transform:translateY(-50%); color:var(--dim); pointer-events:none; }
  #mdt-con-filter {
    flex:1; min-width:60px; background:var(--bg2); border:1px solid var(--bdr);
    border-radius:3px; color:var(--wht); padding:1px 8px 1px 24px;
    font-size:11px; font-family:var(--ui); outline:none; height:20px;
    -webkit-appearance:none;
  }
  #mdt-con-filter:focus { border-color:var(--acc); }
  #mdt-con-filter::placeholder { color:var(--dim); }
  /* Level dropdown */
  #mdt-con-levels {
    background:var(--bg2); border:1px solid var(--bdr); border-radius:3px;
    color:var(--wht); font-size:11px; font-family:var(--ui); padding:1px 4px;
    height:20px; outline:none; cursor:pointer; flex-shrink:0; -webkit-appearance:none;
  }

  /* Log area */
  #mdt-logwrap {
    flex:${IS_MOBILE ? "1" : "0 1 auto"}; min-height:0; overflow-y:auto; overflow-x:hidden; scroll-behavior:smooth;
    -webkit-overflow-scrolling:touch; background:var(--bg);
  }
  #mdt-logwrap::-webkit-scrollbar { width:6px; }
  #mdt-logwrap::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }

  /* Log entry — icon | message | source */
  .mdt-logentry {
    display:flex; align-items:baseline; gap:6px;
    padding:${IS_MOBILE ? "4px 8px" : "2px 8px"};
    border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);
    line-height:1.6; word-break:break-word; cursor:default;
    position:relative; min-height:${IS_MOBILE ? "28px" : "18px"};
  }
  .mdt-logentry:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-logentry.warn  { background:var(--warn-bg); border-left:2px solid var(--yel); }
  .mdt-logentry.error { background:var(--err-bg);  border-left:2px solid var(--red); }
  .mdt-logentry.result { border-left:2px solid transparent; }
  .mdt-logentry.info  { border-left:2px solid var(--info); }
  /* Icon column */
  .mdt-le-ic {
    font-size:12px; flex-shrink:0; width:14px; text-align:center;
    user-select:none; align-self:flex-start; padding-top:2px;
  }
  /* Message column */
  .mdt-le-msg {
    flex:1; white-space:pre-wrap; font-size:${IS_MOBILE ? "12px" : "11px"};
    font-family:var(--mono); min-width:0; word-break:break-word;
  }
  .mdt-logentry.log    .mdt-le-msg { color:var(--wht); }
  .mdt-logentry.info   .mdt-le-msg { color:var(--info); }
  .mdt-logentry.warn   .mdt-le-msg { color:var(--yel); }
  .mdt-logentry.error  .mdt-le-msg { color:var(--red); }
  .mdt-logentry.result .mdt-le-msg { color:var(--wht); }
  /* Source link (right side) */
  .mdt-le-src {
    font-size:10px; color:var(--acc); font-family:var(--ui);
    white-space:nowrap; flex-shrink:0; align-self:flex-start;
    padding-top:3px; cursor:pointer; opacity:.8;
    text-decoration:underline; text-underline-offset:2px;
    max-width:${IS_MOBILE ? "80px" : "160px"}; overflow:hidden; text-overflow:ellipsis;
  }
  .mdt-le-src:hover { opacity:1; }
  /* Stack trace */
  .mdt-le-stk {
    font-size:10px; color:var(--dim); white-space:pre-wrap;
    border-left:2px solid rgba(var(--glow-ink-rgb, 255,255,255),.1); padding-left:8px;
    margin-top:2px; font-family:var(--mono); width:100%;
  }
  /* Count badge */
  .mdt-cnt {
    background:var(--bg3); color:var(--wht); border-radius:8px;
    padding:0 5px; font-size:10px; font-family:var(--ui);
    margin-left:4px; flex-shrink:0; align-self:center; min-width:18px; text-align:center;
  }
  .mdt-logentry.error .mdt-cnt { background:var(--red); color:var(--glow-on-fill, var(--wht)); }
  .mdt-logentry.warn  .mdt-cnt { background:var(--yel); color:var(--glow-on-fill, #1e1e1e); }

  /* Prompt, like Chrome's console: it follows the last message on a computer and stays at the bottom on a phone */
  #mdt-replwrap {
    display:flex; flex-wrap:wrap; align-items:flex-start; flex-shrink:0;
    border-top:1px solid var(--bdr); background:var(--bg); position:relative;
  }
  #mdt-replpfx {
    padding:0 4px 0 8px; color:var(--acc); font-weight:700;
    font-size:${IS_MOBILE ? "15px" : "13px"}; flex-shrink:0; user-select:none; font-family:var(--mono);
    line-height:${IS_MOBILE ? "39px" : "20px"}; height:${IS_MOBILE ? "39px" : "20px"};
  }
  #mdt-repl-ed {
    flex:1 1 0; min-width:0; display:grid; grid-template-columns:minmax(0,1fr); position:relative;
    max-height:${IS_MOBILE ? "132px" : "200px"}; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin;
    cursor:text;
  }
  #mdt-repl-hl, #mdt-repl {
    grid-area:1/1; display:block; width:100%; margin:0; border:0; box-sizing:border-box;
    font-family:var(--mono); font-size:${IS_MOBILE ? "12px" : "11px"}; font-weight:400; font-style:normal; letter-spacing:0; tab-size:2;
    white-space:pre-wrap; overflow-wrap:anywhere; word-break:normal; text-align:left;
    padding:${IS_MOBILE ? "9px 8px 9px 3px" : "2px 8px 2px 3px"}; line-height:${IS_MOBILE ? "21px" : "16px"};
  }
  #mdt-repl-hl { color:var(--wht); pointer-events:none; user-select:none; background:transparent; min-height:100%; }
  #mdt-repl {
    background:transparent; color:transparent; -webkit-text-fill-color:transparent;
    caret-color:var(--wht); resize:none; outline:none; overflow:hidden; height:100%; min-height:0;
    -webkit-appearance:none; appearance:none; border-radius:0;
  }
  #mdt-repl::selection { background:rgba(var(--glow-accent-rgb, 86,156,214),.38); color:transparent; -webkit-text-fill-color:transparent; }
  .mdt-repl-ghost { color:var(--glow-muted, #7a7a7a); }
  #mdt-repl-prev {
    flex:0 0 100%; min-width:0; padding:${IS_MOBILE ? "0 10px 7px 22px" : "0 8px 3px 21px"};
    color:var(--glow-muted, #8f8f8f); font-family:var(--mono); font-size:${IS_MOBILE ? "12px" : "11px"}; line-height:${IS_MOBILE ? "17px" : "15px"};
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; user-select:text;
  }
  /* Run: a tap target on phones, Enter on a computer */
  #mdt-replrun {
    display:${IS_MOBILE ? "flex" : "none"}; align-items:center; justify-content:center;
    width:44px; height:39px; padding:0; background:transparent; border:none; color:var(--acc);
    cursor:pointer; flex-shrink:0; -webkit-tap-highlight-color:transparent;
  }
  #mdt-replrun svg { width:18px; height:18px; fill:currentColor; stroke-width:1.5; }
  #mdt-replrun:active { background:rgba(var(--glow-accent-rgb, 86,156,214),.16); }
  /* Key row above the on-screen keyboard */
  #mdt-keys {
    flex:0 0 100%; display:none; overflow-x:auto; overflow-y:hidden; gap:4px; padding:4px 6px 5px;
    background:var(--bg1); border-top:1px solid var(--bdr); scrollbar-width:none; touch-action:pan-x;
    -webkit-overflow-scrolling:touch;
  }
  #mdt-keys::-webkit-scrollbar { display:none; }
  ${IS_MOBILE ? "#mdt-replwrap.kb #mdt-keys { display:flex; }" : ""}
  .mdt-key {
    flex:0 0 auto; min-width:36px; height:34px; padding:0 8px; border:0; border-radius:5px;
    background:var(--bg3); color:var(--wht); font:500 14px var(--mono); cursor:pointer;
    -webkit-tap-highlight-color:transparent; user-select:none;
  }
  .mdt-key.nav { background:var(--bg2); color:var(--acc); font-family:var(--ui); }
  .mdt-key:active { background:var(--acc); color:var(--glow-on-fill, #1e1e1e); }

  /* Completions, at the caret like Chrome */
  #mdt-ac {
    position:absolute; bottom:100%; left:0; min-width:${IS_MOBILE ? "0" : "220px"};
    background:var(--glow-popover, #2a2a2b); border:1px solid var(--glow-popover-border, #454545); border-radius:4px; display:none; flex-direction:column;
    max-height:${IS_MOBILE ? "200px" : "216px"}; overflow-y:auto; z-index:2147483647;
    scrollbar-width:thin; box-shadow:0 4px 16px rgba(0,0,0,.55); -webkit-overflow-scrolling:touch;
  }
  .mdt-ac-group { padding:2px 8px; font-size:10px; color:var(--dim); font-family:var(--ui); border-top:1px solid var(--bdr); margin-top:2px; user-select:none; }
  .mdt-ac-item {
    padding:${IS_MOBILE ? "0 12px" : "0 8px"}; min-height:${IS_MOBILE ? "38px" : "20px"}; cursor:pointer;
    font-family:var(--mono); font-size:${IS_MOBILE ? "13px" : "11px"}; color:var(--wht);
    display:flex; align-items:center; gap:14px; white-space:nowrap; flex-shrink:0; -webkit-tap-highlight-color:transparent;
  }
  .mdt-ac-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.07); }
  .mdt-ac-item.sel { background:var(--glow-selected, #04395e); color:var(--glow-strong, #fff); }
  .mdt-ac-hit { font-weight:700; color:var(--glow-strong, #fff); }
  .mdt-ac-name { flex:1; overflow:hidden; text-overflow:ellipsis; }
  .mdt-ac-type { color:var(--glow-muted, #8a8a8a); font-size:10px; font-family:var(--ui); flex-shrink:0; }
  .mdt-ac-item.sel .mdt-ac-type { color:var(--glow-strong, #c8c8c8); }

  /* ══════ NETWORK PANEL ══════ */
  #mdt-net-list { flex:1; overflow-y:auto; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  #mdt-net-list::-webkit-scrollbar { width:6px; }
  #mdt-net-list::-webkit-scrollbar-thumb { background:var(--bg3); }
  .mdt-net-hdr {
    display:grid; grid-template-columns:24px 52px 60px 1fr 52px 54px 60px;
    gap:0; padding:2px 8px; background:var(--bg2);
    border-bottom:1px solid var(--bdr); font-size:10px;
    color:var(--dim); font-family:var(--ui); flex-shrink:0;
    text-transform:uppercase; letter-spacing:.04em; position:sticky; top:0; z-index:1;
  }
  .mdt-net-row {
    display:grid; grid-template-columns:24px 52px 60px 1fr 52px 54px 60px;
    gap:0; padding:${IS_MOBILE ? "5px 8px" : "3px 8px"}; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);
    cursor:pointer; align-items:center; font-size:12px; transition:background .1s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-net-row:hover { background:var(--bg2); }
  .mdt-net-row.sel { background:var(--glow-selected, #1a3a5c); }
  .mdt-net-row.pend { opacity:.5; }
  .mdt-net-row.err { background:rgba(244,71,71,.07); }
  .mdt-net-row > span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mdt-net-row .nc-ico { font-size:12px; }
  .mdt-method { font-weight:700; font-size:11px; }
  .mdt-m-GET { color:var(--grn); } .mdt-m-POST { color:var(--acc); }
  .mdt-m-PUT { color:var(--org); } .mdt-m-DELETE { color:var(--red); }
  .mdt-m-PATCH { color:var(--pur); } .mdt-m-X { color:var(--dim); }
  .mdt-st-2 { color:var(--grn); } .mdt-st-3 { color:var(--acc); }
  .mdt-st-4 { color:var(--yel); } .mdt-st-5 { color:var(--red); }
  .mdt-st-x { color:var(--dim); }
  .mdt-net-waterfall { background:var(--bg2); border-radius:2px; height:10px; position:relative; }
  .mdt-net-bar { height:100%; border-radius:2px; background:var(--acc); position:absolute; opacity:.7; }
  #mdt-net-detail {
    display:none; flex-direction:column; border-top:2px solid var(--acc);
    background:var(--bg); max-height:45%; overflow:hidden; flex-shrink:0;
  }
  #mdt-net-detail.on { display:flex; }
  #mdt-net-detail-tabs {
    display:flex; background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0;
  }
  .mdt-ndt {
    padding:4px 12px; cursor:pointer; border:none; background:transparent;
    color:var(--dim); font-size:11px; font-family:var(--ui);
    border-bottom:2px solid transparent; transition:all .15s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-ndt:hover { color:var(--wht); }
  .mdt-ndt.on { color:var(--acc); border-bottom-color:var(--acc); }
  #mdt-net-detail-body { flex:1; overflow-y:auto; padding:8px 12px; font-size:12px; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  .mdt-drow { display:flex; gap:8px; padding:2px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-dk { color:var(--dim); min-width:130px; flex-shrink:0; font-size:11px; font-family:var(--ui); }
  .mdt-dv { color:var(--wht); word-break:break-all; }
  .mdt-dsec { color:var(--acc); font-weight:700; padding:6px 0 3px; font-size:11px; font-family:var(--ui); text-transform:uppercase; letter-spacing:.06em; }
  .mdt-hdr-name { color:var(--org); } .mdt-hdr-val { color:var(--wht); }

  /* ══════ ELEMENTS / DOM PANEL ══════ */
  #mdt-dom-outer { flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0; }
  /* Desktop: tree | sidebar side by side. Mobile: tree on top, sidebar below */
  #mdt-dom-split {
    flex:1; display:flex; overflow:hidden; min-height:0;
    flex-direction:${IS_MOBILE ? "column" : "row"};
  }

  /* ── DOM Tree ── */
  #mdt-dom-tree {
    flex:1; overflow:auto; padding:2px 0; font-size:11px;
    scrollbar-width:thin; -webkit-overflow-scrolling:touch;
    background:var(--bg); line-height:1;
    min-height:120px; /* ensure tree always visible on mobile */
  }
  #mdt-dom-tree::-webkit-scrollbar { width:6px; }
  #mdt-dom-tree::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }

  /* Each DOM row — one line, compact */
  .mdt-drow2 {
    display:flex; align-items:center; height:16px;
    padding-right:8px; cursor:pointer; white-space:pre;
    font-size:11px; position:relative; flex-shrink:0;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-drow2:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.06); }
  .mdt-drow2.sel  { background:var(--glow-selected, #1a3a5c); }
  /* Mini action button ⋮ shown on hover / always on touch */
  .mdt-drow2 .mdt-dom-menubtn {
    display:none; align-items:center; justify-content:center;
    margin-left:auto; flex-shrink:0;
    width:18px; height:16px; border-radius:3px;
    background:transparent; border:none; cursor:pointer;
    color:var(--dim); font-size:14px; line-height:1;
    padding:0; transition:color .1s, background .1s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-drow2:hover .mdt-dom-menubtn { display:flex; }
  .mdt-drow2.sel  .mdt-dom-menubtn { display:flex; color:rgba(var(--glow-ink-rgb, 255,255,255),.5); }
  .mdt-dom-menubtn:hover { color:var(--wht) !important; background:rgba(var(--glow-ink-rgb, 255,255,255),.12); }
  /* Always visible on touch screens */
  @media (pointer:coarse) { .mdt-drow2 .mdt-dom-menubtn { display:flex; } }
  /* Blue left bar on selected */
  .mdt-drow2.sel::before {
    content:''; position:absolute; left:0; top:0; bottom:0;
    width:2px; background:var(--acc); pointer-events:none;
  }
  /* Closing tag row — same height */
  .mdt-dclose {
    display:flex; align-items:center; height:16px;
    padding-right:8px; white-space:pre; font-size:11px;
  }
  /* Inline text rows */
  .mdt-dtextrow {
    display:flex; align-items:center; height:16px;
    padding-right:8px; white-space:nowrap; font-size:11px;
    cursor:pointer; -webkit-tap-highlight-color:transparent;
  }
  .mdt-dtextrow:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }

  /* Toggle ▶/▼ — MUST have fixed width so tag starts at same x */
  .mdt-dtog {
    display:inline-flex; align-items:center; justify-content:center;
    width:10px; height:16px; flex-shrink:0; cursor:pointer;
    color:var(--dim); font-size:8px; user-select:none;
    margin-right:2px;
  }
  .mdt-dtog:hover { color:var(--wht); }
  /* Placeholder for nodes without children — same width */
  .mdt-dnotog { display:inline-block; width:10px; flex-shrink:0; margin-right:2px; }

  /* Colors — DevTools palette */
  .mdt-tag  { color:var(--glow-tag, #569cd6); }            /* <tag> blue */
  .mdt-an   { color:var(--glow-property, #9cdcfe); }            /* attr-name light-blue */
  .mdt-av   { color:var(--glow-string, #ce9178); }            /* attr-value orange */
  .mdt-txt  { color:var(--dim); font-style:italic; }  /* text node */
  .mdt-cmt  { color:var(--glow-comment, #6a9955); font-style:italic; }     /* comment */
  .mdt-eq   { color:var(--wht); }                     /* = sign */

  /* ── Styles Sidebar: RIGHT on desktop, BOTTOM on mobile ── */
  #mdt-dom-side {
    overflow:hidden; flex-shrink:0;
    display:flex; flex-direction:column; background:var(--bg1);
    transition:all .18s ease;
    ${IS_MOBILE
      ? "height:0;border-top:1px solid var(--bdr);width:100%;"
      : "width:0;border-left:1px solid var(--bdr);"
    }
  }
  ${IS_MOBILE
    ? "#mdt-dom-side.on { height:var(--mdt-side,48%); max-height:calc(100% - 64px); overflow:hidden; }"
    : "#mdt-dom-side.on { width:var(--mdt-side,280px); max-width:calc(100% - 140px); overflow:hidden; }"
  }
  /* Splitter between the DOM tree and the Styles sidebar (drag / double-tap / arrow keys) */
  #mdt-dom-gutter {
    display:none; flex-shrink:0; position:relative; z-index:2;
    touch-action:none; -webkit-tap-highlight-color:transparent; outline:none;
    background:var(--bg1);
    ${IS_MOBILE
      ? "height:16px; width:100%; cursor:row-resize; border-top:1px solid var(--bdr); align-items:center; justify-content:center;"
      : "width:6px; margin:0 -3px; cursor:col-resize; background:transparent;"
    }
  }
  #mdt-dom-split.mdt-side-on > #mdt-dom-gutter { display:flex; }
  #mdt-dom-split.mdt-side-on > #mdt-dom-side { ${IS_MOBILE ? "border-top:none;" : ""} }
  #mdt-dom-gutter .mdt-grip {
    pointer-events:none; border-radius:3px; background:var(--dim); opacity:.55; transition:opacity .12s, background .12s;
    ${IS_MOBILE ? "width:36px; height:4px;" : "position:absolute; left:2px; top:0; bottom:0; width:2px; opacity:0;"}
  }
  #mdt-dom-gutter:hover .mdt-grip, #mdt-dom-gutter:focus-visible .mdt-grip, #mdt-dom-gutter.drag .mdt-grip { opacity:1; background:var(--acc); }
  #mdt-dom-split.mdt-splitting, #mdt-dom-split.mdt-splitting * { user-select:none !important; cursor:${IS_MOBILE ? "row-resize" : "col-resize"} !important; }
  #mdt-dom-split.mdt-splitting > #mdt-dom-side { transition:none !important; }

  /* Sidebar tab bar — Styles / Computed / Layout / Event Listeners */
  #mdt-styles-tabs {
    display:flex; flex-shrink:0; background:var(--bg1);
    border-bottom:1px solid var(--bdr); overflow-x:auto; scrollbar-width:none;
    height:28px;
  }
  #mdt-styles-tabs::-webkit-scrollbar { display:none; }
  .mdt-stab {
    padding:0 10px; font-size:11px; font-family:var(--ui); color:var(--dim);
    cursor:pointer; border:none; background:transparent;
    border-bottom:2px solid transparent; height:28px;
    display:flex; align-items:center; white-space:nowrap;
    transition:color .12s; flex-shrink:0;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-stab:hover { color:var(--wht); }
  .mdt-stab.on { color:var(--wht); border-bottom-color:var(--acc); }

  /* Filter row */
  #mdt-styles-filter {
    display:flex; align-items:center; gap:4px; padding:3px 6px;
    border-bottom:1px solid var(--bdr); flex-shrink:0; background:var(--bg1);
  }
  #mdt-styles-filter input {
    flex:1; background:var(--bg2); border:1px solid var(--bdr); border-radius:3px;
    color:var(--wht); padding:1px 6px; font-size:11px; font-family:var(--ui);
    outline:none; height:20px; -webkit-appearance:none;
  }
  #mdt-styles-filter input:focus { border-color:var(--acc); }
  .mdt-sf-btn {
    background:transparent; border:1px solid var(--bdr); border-radius:2px;
    color:var(--dim); font-size:10px; padding:1px 5px; cursor:pointer;
    font-family:var(--ui); transition:all .12s; height:20px;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-sf-btn:hover { color:var(--wht); }
  .mdt-sf-btn.on { color:var(--acc); border-color:var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.08); }

  /* Styles scroll body */
  #mdt-styles-body {
    flex:1; overflow-y:auto; scrollbar-width:thin;
    -webkit-overflow-scrolling:touch; display:block;
  }
  #mdt-styles-body::-webkit-scrollbar { width:4px; }
  #mdt-styles-body::-webkit-scrollbar-thumb { background:var(--bg3); }
  #mdt-computed-body {
    flex:1; overflow-y:auto; scrollbar-width:thin;
    -webkit-overflow-scrolling:touch; display:none; padding:4px 0;
  }
  #mdt-computed-body::-webkit-scrollbar { width:4px; }
  #mdt-computed-body::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Style block: "element.style { ... }" */
  .mdt-style-block { border-bottom:1px solid var(--bdr); padding-bottom:4px; }
  .mdt-style-selector {
    padding:4px 8px 2px; font-size:11px; font-family:var(--mono);
    color:var(--wht); cursor:default; user-select:text;
  }
  .mdt-style-selector-name { color:var(--glow-function, #dcdcaa); } /* selector in yellow */
  .mdt-style-brace { color:var(--wht); }
  .mdt-style-source {
    float:right; color:var(--dim); font-size:10px; font-family:var(--ui);
    font-style:normal; cursor:pointer;
  }
  .mdt-style-source:hover { color:var(--acc); text-decoration:underline; }
  .mdt-style-closebrace { padding:2px 8px 4px 8px; font-size:11px; color:var(--wht); }

  /* Individual rule line */
  .mdt-style-rule {
    display:flex; align-items:center; padding:0 4px 0 20px;
    font-size:11px; min-height:15px; line-height:1.5;
    font-family:var(--mono); gap:0;
  }
  .mdt-style-rule:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-style-prop { color:var(--glow-property, #9cdcfe); flex-shrink:0; }  /* light blue for prop */
  .mdt-style-colon { color:var(--wht); padding:0 1px 0 0; flex-shrink:0; }
  .mdt-style-val { color:var(--wht); flex:1; word-break:break-word; }
  .mdt-style-val.color-val { color:var(--glow-string, #ce9178); }
  .mdt-style-semi { color:var(--wht); flex-shrink:0; }
  .mdt-style-disabled { opacity:.4; text-decoration:line-through; }
  /* Color swatch */
  .mdt-cb {
    display:inline-block; width:9px; height:9px;
    border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.25); border-radius:1px;
    margin-right:3px; vertical-align:middle; flex-shrink:0;
  }

  /* Computed panel rows */
  .mdt-comp-row {
    display:flex; align-items:baseline; gap:0; padding:1px 8px;
    font-size:11px; min-height:15px; font-family:var(--mono);
  }
  .mdt-comp-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-comp-prop { color:var(--glow-property, #9cdcfe); width:150px; flex-shrink:0; overflow:hidden; text-overflow:ellipsis; }
  .mdt-comp-val { color:var(--wht); flex:1; word-break:break-word; }

  /* ── BOTTOM: Breadcrumb ── */
  #mdt-dom-breadcrumb {
    display:flex; align-items:center; flex-shrink:0;
    overflow-x:auto; scrollbar-width:none;
    background:var(--glow-inset, #111); border-top:1px solid var(--bdr);
    padding:0 8px; height:20px; gap:0;
    font-family:var(--mono); font-size:11px;
    -webkit-overflow-scrolling:touch;
  }
  #mdt-dom-breadcrumb::-webkit-scrollbar { display:none; }
  .mdt-bc-item {
    display:inline-flex; align-items:center; gap:0;
    white-space:nowrap; cursor:pointer; padding:0 3px;
    height:20px; border-radius:2px; color:var(--dim);
    transition:background .1s; -webkit-tap-highlight-color:transparent;
  }
  .mdt-bc-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.08); color:var(--wht); }
  .mdt-bc-item.active .mdt-bc-tag { color:var(--wht); }
  .mdt-bc-tag { color:var(--glow-tag, #569cd6); }
  .mdt-bc-id  { color:var(--wht); }
  .mdt-bc-cls { color:var(--glow-property, #9cdcfe); font-size:10px; }
  .mdt-bc-sep { color:var(--dim); padding:0 1px; user-select:none; font-size:10px; }

  /* ── Guide panel ── */
  #mdt-guide-scroll {
    flex:1; overflow-y:auto; padding:0; scrollbar-width:thin;
    -webkit-overflow-scrolling:touch; background:var(--bg);
  }
  #mdt-guide-scroll::-webkit-scrollbar { width:6px; }
  #mdt-guide-scroll::-webkit-scrollbar-thumb { background:var(--bg3); }
  /* Guide hero */
  .mdt-guide-hero {
    background:linear-gradient(135deg,var(--glow-hero-start, #1a2744),var(--glow-hero-end, #0d1117));
    padding:20px 20px 16px; border-bottom:1px solid var(--bdr);
  }
  .mdt-guide-hero-title {
    font-size:18px; font-weight:700; color:var(--wht);
    font-family:var(--ui); margin-bottom:4px;
    display:flex; align-items:center; gap:8px;
  }
  .mdt-guide-hero-sub { font-size:12px; color:var(--dim); font-family:var(--ui); }
  /* Step cards */
  .mdt-guide-steps { padding:12px 14px; display:flex; flex-direction:column; gap:8px; }
  .mdt-guide-step {
    background:var(--bg1); border:1px solid var(--bdr); border-radius:6px;
    overflow:hidden; cursor:pointer; transition:border-color .15s;
  }
  .mdt-guide-step:hover { border-color:rgba(var(--glow-accent-rgb, 86,156,214),.4); }
  .mdt-guide-step.open { border-color:var(--acc); }
  .mdt-guide-step-hdr {
    display:flex; align-items:center; gap:10px; padding:10px 14px;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-guide-step-num {
    width:24px; height:24px; border-radius:50%; background:var(--acc);
    color:var(--glow-on-fill, #1e1e1e); font-size:11px; font-weight:700; font-family:var(--ui);
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }
  .mdt-guide-step.done .mdt-guide-step-num { background:var(--grn); }
  .mdt-guide-step-title { font-size:12px; font-weight:600; color:var(--wht); font-family:var(--ui); flex:1; }
  .mdt-guide-step-tag {
    font-size:10px; color:var(--dim); font-family:var(--ui); flex-shrink:0;
    background:var(--bg3); border-radius:3px; padding:1px 6px;
  }
  .mdt-guide-step-tag.mobile { color:var(--org); background:rgba(215,186,125,.1); }
  .mdt-guide-step-arrow { color:var(--dim); font-size:11px; flex-shrink:0; transition:transform .15s; }
  .mdt-guide-step.open .mdt-guide-step-arrow { transform:rotate(90deg); }
  /* Step body */
  .mdt-guide-step-body {
    display:none; padding:0 14px 12px; border-top:1px solid var(--bdr);
    background:var(--bg);
  }
  .mdt-guide-step.open .mdt-guide-step-body { display:block; }
  .mdt-guide-desc { font-size:11px; color:var(--dim); font-family:var(--ui); line-height:1.7; padding:10px 0 6px; }
  /* Step visual demo */
  .mdt-guide-demo {
    background:var(--bg2); border-radius:4px; padding:10px 12px; margin:6px 0;
    font-size:11px; font-family:var(--mono); color:var(--wht);
    border-left:3px solid var(--acc); line-height:1.8;
  }
  .mdt-guide-demo.warn { border-color:var(--org); }
  .mdt-guide-demo.green { border-color:var(--grn); }
  /* Try it button */
  .mdt-guide-try {
    background:var(--acc); color:var(--glow-on-fill, #1e1e1e); border:none; border-radius:4px;
    padding:6px 14px; font-size:11px; font-weight:700; font-family:var(--ui);
    cursor:pointer; margin-top:8px; -webkit-tap-highlight-color:transparent;
    transition:opacity .15s; display:inline-flex; align-items:center; gap:6px;
  }
  .mdt-guide-try:hover { opacity:.85; }
  .mdt-guide-tip {
    display:flex; align-items:flex-start; gap:8px; padding:8px 12px;
    background:rgba(var(--glow-accent-rgb, 86,156,214),.06); border-radius:4px; margin:6px 0;
    font-size:11px; font-family:var(--ui); color:var(--wht); line-height:1.6;
  }
  .mdt-guide-tip-icon { font-size:14px; flex-shrink:0; }
  /* Mobile tip banner */
  .mdt-guide-mobile-banner {
    background:rgba(215,186,125,.08); border:1px solid rgba(215,186,125,.2);
    border-radius:4px; padding:10px 12px; margin:6px 0;
    display:flex; align-items:flex-start; gap:8px;
    font-size:11px; font-family:var(--ui); color:var(--org); line-height:1.6;
  }
  /* Progress bar */
  .mdt-guide-progress { padding:0 14px 14px; }
  .mdt-guide-prog-label { font-size:11px; color:var(--dim); font-family:var(--ui); margin-bottom:4px; }
  .mdt-guide-prog-bar { height:4px; background:var(--bg3); border-radius:2px; overflow:hidden; }
  .mdt-guide-prog-fill { height:100%; background:var(--acc); border-radius:2px; transition:width .4s ease; }
  /* Pick button glow when active */
  .mdt-pick-btn.on { color:var(--acc) !important; box-shadow:0 0 0 2px rgba(var(--glow-accent-rgb, 86,156,214),.3); }

  /* ── Inspect cursor overlay ── */
  #mdt-iov.on { cursor:crosshair; }
  #mdt-pick-cursor {
    position:fixed; pointer-events:none; z-index:2147483646; display:none;
    width:24px; height:24px; transform:translate(-50%,-50%);
  }
  #mdt-pick-cursor.on { display:block; }
  .mdt-pick-ring {
    position:absolute; inset:0; border:2px solid var(--acc);
    border-radius:50%; animation:mdt-pulse 1.2s ease-in-out infinite;
  }
  .mdt-pick-dot {
    position:absolute; top:50%; left:50%;
    width:4px; height:4px; background:var(--acc); border-radius:50%;
    transform:translate(-50%,-50%);
  }
  @keyframes mdt-pulse {
    0%,100% { transform:scale(1); opacity:1; }
    50% { transform:scale(1.4); opacity:.5; }
  }

  /* ── Styles action buttons (copy/delete) — appear on hover ── */
  .mdt-style-actions {
    display:none; align-items:center; gap:2px;
    margin-left:auto; flex-shrink:0; padding-left:6px;
  }
  .mdt-style-rule:hover .mdt-style-actions { display:flex; }
  /* Always visible on touch devices */
  @media (pointer:coarse) { .mdt-style-actions { display:flex; } }
  .mdt-style-action-btn {
    background:transparent; border:none; cursor:pointer; padding:1px 3px;
    font-size:11px; color:var(--dim); border-radius:2px; line-height:1;
    transition:color .1s,background .1s; -webkit-tap-highlight-color:transparent;
    height:16px; display:flex; align-items:center;
  }
  .mdt-style-action-btn:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.08); }
  /* Copy button in selector header */
  .mdt-style-copy-btn {
    background:transparent; border:none; cursor:pointer; padding:1px 4px;
    font-size:11px; color:var(--dim); border-radius:2px;
    transition:color .1s; -webkit-tap-highlight-color:transparent;
    opacity:0; transition:opacity .15s;
  }
  .mdt-style-block:hover .mdt-style-copy-btn,
  .mdt-style-selector:hover .mdt-style-copy-btn { opacity:1; }
  @media (pointer:coarse) { .mdt-style-copy-btn { opacity:1; } }
  .mdt-style-copy-btn:hover { color:var(--acc); }
  /* Strike-through for disabled rules */
  .mdt-style-rule.disabled .mdt-style-prop,
  .mdt-style-rule.disabled .mdt-style-val { text-decoration:line-through; opacity:.45; }
  /* Active add-property row */
  .mdt-style-addrow-active { background:rgba(var(--glow-accent-rgb, 86,156,214),.04); border-left:2px solid var(--acc); }
  /* ── Inline edit input (inside style rules) ── */
  .mdt-style-editinput {
    background:var(--bg); border:1px solid var(--acc); border-radius:2px;
    color:var(--wht); font-size:11px; font-family:var(--mono);
    padding:0 4px; outline:none; min-width:40px; height:16px;
    vertical-align:baseline; line-height:1; -webkit-appearance:none;
  }
  .mdt-style-editinput:focus { box-shadow:0 0 0 1px var(--acc); }
  /* Add property row */
  .mdt-style-addprop {
    padding:0 8px 2px 20px; font-size:11px; color:var(--dim);
    font-family:var(--mono); cursor:pointer; font-style:italic;
  }
  .mdt-style-addprop:hover { color:var(--acc); }
  /* Checkbox to disable rule */
  .mdt-style-cb {
    width:12px; height:12px; margin:0 2px 0 0; flex-shrink:0;
    cursor:pointer; accent-color:var(--acc); vertical-align:middle;
  }
  /* Space span — keeps tag-attr separation */
  .mdt-sp { white-space:pre; } /* preserves the space */
  /* Context menu — shared by DOM tree and Source editor */
  .mdt-ctx-menu { -webkit-user-select:none; user-select:none; }
  .mdt-ctx-item { -webkit-tap-highlight-color:transparent; }
  /* Source editor context menu specifics */
  .mdt-src-ctx-sep { height:1px; background:var(--bdr); margin:3px 0; }
  /* Legacy compat */
  .mdt-propsec,.mdt-proprow,.mdt-propkey,.mdt-propval { display:none; }

  /* ══════════════════════════════════════════════════════════════
     SOURCES PANEL
     LEFT: file navigator | CENTER: editor | RIGHT: debugger sidebar
  ══════════════════════════════════════════════════════════════ */
  #mdt-src-outer { flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0; }

  /* Sub-tabs row: Page / Workspace / … */
  #mdt-src-subtabs {
    display:flex; align-items:center; background:var(--bg1);
    border-bottom:1px solid var(--bdr); flex-shrink:0; padding:0 4px;
    height:26px; gap:0;
  }
  #mdt-src-tools { display:flex; flex:1; min-width:0; overflow-x:auto; scrollbar-width:none; overscroll-behavior-inline:contain; }
  #mdt-src-tools::-webkit-scrollbar { display:none; }
  .mdt-src-stab {
    padding:0 10px; font-size:11px; font-family:var(--ui); color:var(--dim);
    cursor:pointer; border:none; background:transparent;
    border-bottom:2px solid transparent; height:26px;
    display:flex; align-items:center; flex-shrink:0; white-space:nowrap; transition:color .15s,border-color .15s;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-src-stab:hover { color:var(--wht); }
  .mdt-src-stab.on { color:var(--wht); border-bottom-color:var(--acc); }
  #mdt-src-stab-more {
    margin-left:auto; padding:0 6px; color:var(--dim); cursor:pointer;
    border:none; background:transparent; height:26px; display:flex; align-items:center;
    font-size:14px; min-width:${IS_MOBILE ? "36px" : "24px"}; justify-content:center; -webkit-tap-highlight-color:transparent;
  }
  #mdt-src-stab-more[hidden] { display:none; }
  /* Snippets panel */
  #mdt-snippets-nav { display:flex; flex-direction:column; height:100%; }
  #mdt-snippets-nav-hdr { display:flex; align-items:center; justify-content:space-between; padding:4px 8px; border-bottom:1px solid var(--bdr); flex-shrink:0; background:var(--bg2); min-height:26px; }
  #mdt-snippets-nav-hdr span { font-size:10px; font-weight:600; color:var(--dim); font-family:var(--ui); text-transform:uppercase; letter-spacing:.06em; }
  #mdt-snippets-new-btn { background:transparent; border:none; color:var(--acc); cursor:pointer; font-size:18px; line-height:1; padding:0 2px; -webkit-tap-highlight-color:transparent; }
  #mdt-snippets-new-btn:hover { color:var(--wht); }
  #mdt-snippet-save-status { padding:4px 8px; font:11px/1.35 var(--ui); color:var(--dim); flex-shrink:0; }
  #mdt-snippet-save-status.warn { color:var(--org); }
  #mdt-snippets-list { flex:1; overflow-y:auto; scrollbar-width:thin; }
  .mdt-snippet-item {
    display:flex; align-items:center; gap:5px; padding:3px 8px;
    cursor:pointer; font-size:12px; font-family:var(--ui); color:var(--wht);
    min-height:${IS_MOBILE?"30px":"22px"}; -webkit-tap-highlight-color:transparent;
    position:relative; border-radius:2px;
  }
  .mdt-snippet-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.06); }
  .mdt-snippet-item.active { background:var(--glow-selected, #094771); }
  .mdt-snippet-item .snip-icon { font-size:11px; flex-shrink:0; }
  /* Name — click to rename inline */
  .mdt-snippet-item .snip-name {
    flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
    cursor:text;
  }
  /* Inline rename input */
  .mdt-snippet-item .snip-rename-inp {
    flex:1; background:var(--bg); border:1px solid var(--acc); border-radius:2px;
    color:var(--wht); font-size:12px; font-family:var(--ui); padding:1px 5px;
    outline:none; min-width:0; -webkit-appearance:none;
  }
  /* Action buttons group — hidden until hover, always on touch */
  .mdt-snip-actions {
    display:none; align-items:center; gap:2px; flex-shrink:0;
  }
  .mdt-snippet-item:hover .mdt-snip-actions { display:flex; }
  .mdt-snippet-item.active .mdt-snip-actions { display:flex; }
  @media (pointer:coarse) { .mdt-snip-actions { display:flex; } }
  /* Each action button */
  .mdt-snip-act {
    background:transparent; border:none; cursor:pointer; padding:2px 4px;
    font-size:11px; border-radius:3px; color:var(--dim); line-height:1;
    transition:color .1s, background .1s; -webkit-tap-highlight-color:transparent;
    height:18px; display:flex; align-items:center; justify-content:center;
  }
  .mdt-snip-act:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.12); }
  .mdt-snip-act.run  { color:var(--acc); }
  .mdt-snip-act.del  { color:var(--red); }
  .mdt-snip-act.rename { color:var(--org); }
  .mdt-snip-run-btn { background:var(--grn); border:none; color:var(--glow-on-fill, #1e1e1e); border-radius:3px; padding:2px 10px; font-size:11px; font-weight:700; font-family:var(--ui); cursor:pointer; display:flex; align-items:center; gap:4px; -webkit-tap-highlight-color:transparent; transition:opacity .12s; }
  .mdt-snip-run-btn:hover { opacity:.85; }

  /* Snippet editor */
  .mdt-snip-editor-wrap {
    display:flex; flex:1; overflow:hidden; background:var(--bg);
    min-height:0; position:relative;
    --source-line-height:${IS_MOBILE ? "27px" : "20px"};
    --source-padding:${IS_MOBILE ? "10px" : "8px"};
  }
  /* Line numbers gutter */
  .mdt-snip-gutter {
    width:${IS_MOBILE ? "44px" : "40px"}; flex-shrink:0; background:var(--bg1);
    border-right:1px solid var(--bdr);
    font-family:var(--mono); font-size:${IS_MOBILE ? "13px" : "11px"};
    line-height:var(--source-line-height);
    color:var(--dim); text-align:right;
    padding:var(--source-padding) 6px var(--source-padding) 0;
    overflow:hidden; box-sizing:border-box; user-select:none;
    white-space:pre; pointer-events:none;
  }
  .mdt-snip-ta {
    flex:1; margin:0; background:var(--bg); border:none; outline:none; resize:none;
    font-family:var(--mono); font-size:${IS_MOBILE ? "16px" : "12px"};
    line-height:var(--source-line-height);
    color:var(--wht); caret-color:var(--wht);
    padding:var(--source-padding);
    tab-size:2; box-sizing:border-box;
    -webkit-appearance:none; scrollbar-width:thin; overflow:auto;
    white-space:pre; min-width:0; min-height:0; width:100%;
    user-select:text; -webkit-user-select:text;
  }
  .mdt-snip-ta::-webkit-scrollbar { width:6px; height:6px; }
  .mdt-snip-ta::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Three-column split */
  #mdt-src-split {
    flex:1; display:flex; overflow:hidden; min-height:0;
    flex-direction:${IS_MOBILE ? "column" : "row"};
  }

  /* File Navigator */
  #mdt-src-nav {
    overflow:auto; font-size:12px; scrollbar-width:thin;
    background:var(--bg1); transition:all .18s ease;
    -webkit-overflow-scrolling:touch;
    ${IS_MOBILE
      ? "width:100%;flex-shrink:0;border-bottom:1px solid var(--bdr);height:180px;"
      : "width:200px;flex-shrink:0;border-right:1px solid var(--bdr);"
    }
  }
  ${IS_MOBILE
    ? "#mdt-src-nav.collapsed { height:0; overflow:hidden; border-bottom:none; }"
    : "#mdt-src-nav.collapsed { width:0; overflow:hidden; border-right:none; }"
  }
  #mdt-src-nav::-webkit-scrollbar { width:4px; }
  #mdt-src-nav::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Tree nodes */
  .mdt-tree-node {
    display:flex; align-items:center; gap:4px;
    padding:2px 0; cursor:pointer; white-space:nowrap;
    font-family:var(--ui); font-size:12px; color:var(--wht);
    user-select:none; border-radius:2px; transition:background .1s;
    min-height:${IS_MOBILE ? "28px" : "20px"};
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-tree-node:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
  .mdt-tree-node.selected { background:var(--glow-selected, #094771); color:var(--glow-strong, #fff); }
  .mdt-tree-indent { flex-shrink:0; }
  .mdt-tree-arrow {
    width:14px; flex-shrink:0; color:var(--dim); font-size:10px;
    display:flex; align-items:center; justify-content:center;
    transition:transform .15s;
  }
  .mdt-tree-arrow.open { transform:rotate(90deg); }
  .mdt-tree-icon { font-size:12px; flex-shrink:0; }
  .mdt-tree-label { overflow:hidden; text-overflow:ellipsis; flex:1; }
  .mdt-tree-children { display:none; }
  .mdt-tree-children.open { display:block; }

  /* CENTER — Editor */
  #mdt-src-editor-wrap {
    flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0;
    background:var(--bg);
  }

  /* File tabs bar — open files as tabs */
  #mdt-src-filetabs {
    display:flex; align-items:stretch; flex-shrink:0; overflow-x:auto;
    background:var(--bg1); border-bottom:1px solid var(--bdr); min-height:26px;
    scrollbar-width:none; -webkit-overflow-scrolling:touch;
  }
  #mdt-src-filetabs::-webkit-scrollbar { display:none; }
  .mdt-filetab {
    display:flex; align-items:center; gap:6px; padding:0 12px;
    border-right:1px solid var(--bdr); cursor:pointer; font-size:12px;
    font-family:var(--ui); color:var(--dim); white-space:nowrap;
    background:transparent; border-bottom:1px solid transparent;
    transition:color .15s,background .15s; min-height:26px; flex-shrink:0;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-filetab:hover { background:var(--bg2); color:var(--wht); }
  .mdt-filetab.active { background:var(--bg); color:var(--wht); border-bottom-color:transparent; }
  .mdt-filetab-icon { font-size:11px; }
  .mdt-filetab-name { font-size:12px; }
  .mdt-filetab-close {
    width:14px; height:14px; border-radius:2px; display:flex; align-items:center;
    justify-content:center; color:var(--dim); font-size:10px;
    transition:color .15s,background .15s; cursor:pointer;
  }
  .mdt-filetab-close:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.1); }

  /* Editor view with line numbers */
  #mdt-src-editor { flex:1; overflow:auto; position:relative; -webkit-overflow-scrolling:touch; }
  #mdt-src-code {
    font-size:${IS_MOBILE ? "12px" : "12px"}; line-height:1.6; white-space:pre;
    overflow-x:auto; tab-size:2; min-height:100%;
    display:flex; flex-direction:column;
  }
  #mdt-src-editor:has(.mdt-snip-ta), #mdt-src-code:has(.mdt-snip-ta) {
    display:flex; flex:1; flex-direction:column; min-height:0; overflow:hidden;
  }
  #mdt-src-code-empty {
    display:flex; align-items:center; justify-content:center;
    height:100%; color:var(--dim); font-size:13px; font-family:var(--ui);
    text-align:center; padding:20px; line-height:1.7;
  }
  .mdt-src-line {
    display:flex; align-items:flex-start; min-height:${IS_MOBILE ? "22px" : "19px"};
    cursor:pointer; transition:background .1s;
  }
  .mdt-src-line:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.03); }
  .mdt-src-line.bp { background:rgba(244,71,71,.12); }
  .mdt-src-line.bp .mdt-src-ln { color:var(--red); }
  .mdt-src-ln {
    width:40px; color:var(--dim); text-align:right; padding:0 8px 0 0;
    flex-shrink:0; user-select:none; font-size:11px; line-height:${IS_MOBILE ? "22px" : "19px"};
    border-right:1px solid var(--bdr); position:relative;
  }
  .mdt-src-ln .bp-dot {
    position:absolute; left:4px; top:50%; transform:translateY(-50%);
    width:8px; height:8px; border-radius:50%; background:var(--red); display:none;
  }
  .mdt-src-line.bp .bp-dot { display:block; }
  .mdt-src-code-txt { flex:1; padding:0 12px; color:var(--wht); line-height:${IS_MOBILE ? "22px" : "19px"}; }

  /* Editor bottom bar */
  #mdt-src-statusbar {
    display:flex; align-items:center; justify-content:space-between;
    background:var(--glow-status, #007acc); padding:0 12px; font-size:11px; font-family:var(--ui);
    color:#fff; flex-shrink:0; height:20px; gap:12px;
  }
  #mdt-src-statusbar .sb-left { display:flex; align-items:center; gap:12px; }
  #mdt-src-statusbar .sb-right { display:flex; align-items:center; gap:12px; color:rgba(255,255,255,.8); }
  #mdt-src-prettybtn {
    background:transparent; border:none; color:#fff; cursor:pointer;
    font-family:var(--mono); font-size:12px; padding:0; display:flex; align-items:center; gap:4px;
    -webkit-tap-highlight-color:transparent;
  }
  #mdt-src-prettybtn:hover { text-decoration:underline; }

  /* RIGHT — Debugger Sidebar */
  #mdt-src-dbg {
    width:${IS_IOS ? "0" : "220px"}; flex-shrink:0; overflow-y:auto; overflow-x:hidden;
    border-left:1px solid var(--bdr); font-size:12px; scrollbar-width:thin;
    background:var(--bg1); transition:width .2s;
    -webkit-overflow-scrolling:touch;
  }
  #mdt-src-dbg.collapsed { width:0; border-left:none; }
  #mdt-src-dbg::-webkit-scrollbar { width:4px; }
  #mdt-src-dbg::-webkit-scrollbar-thumb { background:var(--bg3); }


  /* ═══ FIX iPhone Safari: layout Sources ═══ */
  ${IS_MOBILE ? `
  /* On mobile srcSplit is a column: the debugger becomes a vertical pane */
  #mdt-src-dbg {
    width: 100% !important;
    height: 0;
    border-left: none !important;
    border-top: 1px solid var(--bdr);
    transition: height .2s ease;
    flex-shrink: 0;
  }
  #mdt-src-dbg.collapsed {
    height: 0 !important;
    border-top: none;
  }
  #mdt-src-dbg:not(.collapsed) {
    height: 40vh;
  }
  /* The editor must never collapse to zero height */
  #mdt-src-editor-wrap {
    min-height: 200px;
    flex: 1 1 auto;
  }
  /* File nav: same logic as the debugger */
  #mdt-src-nav.collapsed {
    height: 0 !important;
    border-bottom: none !important;
    overflow: hidden !important;
  }
  #mdt-src-nav:not(.collapsed) {
    height: 35vh;
    flex-shrink: 0;
  }
  /* srcSplit must be able to compute its children's heights */
  #mdt-src-split {
    min-height: 0;
  }
  ` : ""}

  /* Leave room for the editor below the mobile Sources panes. */
  ${IS_MOBILE ? `
  #mdt-src-editor-wrap { min-height:0; }
  #mdt-src-split:has(.mdt-snip-ta) #mdt-src-nav { max-height:38%; }
  #mdt-src-split:has(.mdt-snip-ta) #mdt-src-dbg { max-height:24%; }
  #mdt-root.glow-source-editing :is(#mdt-src-subtabs, #mdt-src-mobile-bar,
    #mdt-src-nav, #mdt-src-dbg, #mdt-src-filetabs) {
    display:none;
  }
  #mdt-snippets-list {
    flex: 1 1 auto;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
  }
  /* Bigger, tap-friendly + button */
  #mdt-snippets-new-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    -webkit-tap-highlight-color: rgba(var(--glow-accent-rgb, 86,156,214),.2);
  }
  ` : ""}

  /* Debugger section */
  .mdt-dbg-sec {
    border-bottom:1px solid var(--bdr);
  }
  .mdt-dbg-sec-hdr {
    display:flex; align-items:center; gap:6px; padding:5px 10px;
    cursor:pointer; font-size:11px; font-family:var(--ui); color:var(--wht);
    user-select:none; background:var(--bg1); -webkit-tap-highlight-color:transparent;
    min-height:${IS_MOBILE ? "32px" : "24px"};
  }
  .mdt-dbg-sec-hdr:hover { background:var(--bg2); }
  .mdt-dbg-arrow {
    color:var(--dim); font-size:9px; width:12px; flex-shrink:0;
    transition:transform .15s; display:flex; align-items:center;
  }
  .mdt-dbg-arrow.open { transform:rotate(90deg); }
  .mdt-dbg-sec-title { font-weight:600; font-size:11px; color:var(--wht); flex:1; }
  .mdt-dbg-sec-body { padding:4px 0; display:none; }
  .mdt-dbg-sec-body.open { display:block; }

  /* Pause controls */
  #mdt-dbg-controls {
    display:flex; align-items:center; gap:2px; padding:6px 8px;
    border-bottom:1px solid var(--bdr); background:var(--bg2); flex-shrink:0;
  }
  .mdt-dbg-ctrl {
    background:transparent; border:none; color:var(--dim); cursor:pointer;
    padding:4px; border-radius:3px; display:flex; align-items:center; justify-content:center;
    transition:color .15s,background .15s; -webkit-tap-highlight-color:transparent;
    width:${IS_MOBILE ? "36px" : "28px"}; height:${IS_MOBILE ? "36px" : "28px"};
  }
  .mdt-dbg-ctrl:hover { color:var(--wht); background:var(--bg3); }
  .mdt-dbg-ctrl.active { color:var(--acc); }
  .mdt-dbg-ctrl svg { width:14px; height:14px; }
  #mdt-dbg-status { font-size:11px; font-family:var(--ui); color:var(--dim); padding:4px 10px; font-style:italic; }

  /* Breakpoint item */
  .mdt-dbg-bp-item {
    display:flex; align-items:center; gap:6px; padding:3px 10px;
    font-size:11px; font-family:var(--ui); cursor:pointer;
    -webkit-tap-highlight-color:transparent;
    min-height:${IS_MOBILE ? "28px" : "22px"};
  }
  .mdt-dbg-bp-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-dbg-bp-cb {
    width:12px; height:12px; border:1px solid var(--dim); border-radius:2px;
    flex-shrink:0; display:flex; align-items:center; justify-content:center;
    cursor:pointer;
  }
  .mdt-dbg-bp-cb.checked { background:var(--acc); border-color:var(--acc); }
  .mdt-dbg-bp-cb.checked::after { content:"✓"; color:var(--glow-on-fill, #fff); font-size:8px; }
  .mdt-dbg-bp-label { color:var(--wht); flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mdt-dbg-bp-loc { color:var(--dim); font-size:10px; margin-left:auto; flex-shrink:0; }

  /* Empty state for debugger sections */
  .mdt-dbg-empty { padding:4px 16px 8px; color:var(--dim); font-size:11px; font-style:italic; font-family:var(--ui); }

  /* Watch expression */
  .mdt-dbg-watch-add {
    display:flex; align-items:center; gap:4px; padding:3px 10px;
    cursor:pointer; color:var(--dim); font-size:11px; font-family:var(--ui);
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-dbg-watch-add:hover { color:var(--acc); }

  /* Scope variables */
  .mdt-dbg-scope-var {
    display:flex; align-items:baseline; gap:6px; padding:2px 16px;
    font-size:11px; min-height:${IS_MOBILE ? "24px" : "18px"};
  }
  .mdt-dbg-scope-key { color:var(--org); min-width:70px; flex-shrink:0; }
  .mdt-dbg-scope-val { color:var(--wht); word-break:break-all; }

  /* Mobile: toggle buttons for nav/dbg panels */
  #mdt-src-mobile-bar {
    display:${IS_MOBILE ? "flex" : "none"};
    align-items:center; gap:6px; padding:5px 10px;
    background:var(--bg2); border-bottom:1px solid var(--bdr); flex-shrink:0;
    overflow-x:auto; scrollbar-width:none;
  }
  #mdt-src-mobile-bar::-webkit-scrollbar { display:none; }
  .mdt-src-mob-btn {
    background:var(--bg3); border:1px solid var(--bdr); color:var(--dim);
    border-radius:5px; padding:6px 12px; font-size:12px; font-family:var(--ui);
    cursor:pointer; transition:all .15s; -webkit-tap-highlight-color:transparent;
    white-space:nowrap; flex-shrink:0; display:flex; align-items:center; gap:4px;
    min-height:32px;
  }
  .mdt-src-mob-btn.on { color:var(--acc); border-color:var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.12); }

  /* Horizontal scrollbar for src editor */
  #mdt-src-editor::-webkit-scrollbar { width:6px; height:6px; }
  #mdt-src-editor::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }
  #mdt-src-editor::-webkit-scrollbar-corner { background:var(--bg); }

  /* syntax */
  .tok-kw { color:var(--glow-keyword, #569cd6); } .tok-str { color:var(--glow-string, #ce9178); } .tok-num { color:var(--glow-number, #b5cea8); }
  .tok-cmt { color:var(--glow-comment, #6a9955); font-style:italic; } .tok-fn { color:var(--glow-function, #dcdcaa); }
  .tok-cls { color:var(--grn); } .tok-rx { color:var(--glow-regexp, #d16969); } .tok-op { color:var(--wht); }
  .tok-prop { color:var(--glow-property, #9cdcfe); }

  /* ══════ PERFORMANCE PANEL ══════ */
  #mdt-perf-scroll { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:12px; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  .mdt-pcard { background:var(--bg1); border:1px solid var(--bdr); border-radius:4px; padding:10px 14px; }
  .mdt-pcard h4 { margin:0 0 8px; font-size:10px; font-weight:600; text-transform:uppercase; letter-spacing:.08em; color:var(--dim); font-family:var(--ui); }
  .mdt-pmrow { display:flex; justify-content:space-between; align-items:baseline; padding:3px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-pmrow:last-child { border-bottom:none; }
  .mdt-pmk { color:var(--dim); font-size:11px; font-family:var(--ui); }
  .mdt-pmv { font-size:12px; font-weight:600; }
  .mdt-bar-track { height:6px; background:var(--bg2); border-radius:3px; overflow:hidden; margin-top:5px; }
  .mdt-bar-fill { height:100%; border-radius:3px; background:var(--acc); transition:width .4s ease; }
  .mdt-bar-fill.y { background:var(--yel); } .mdt-bar-fill.r { background:var(--red); }
  .mdt-fps-big { font-size:42px; font-weight:900; color:var(--grn); line-height:1; letter-spacing:-2px; font-family:var(--mono); }
  .mdt-vital { display:flex; align-items:center; gap:8px; padding:4px 0; }
  .mdt-vital-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
  .mdt-vital-g { background:var(--grn); } .mdt-vital-y { background:var(--yel); } .mdt-vital-r { background:var(--red); }

  /* ══════ APPLICATION PANEL ══════ */
  #mdt-app-outer { flex:1; display:flex; flex-direction:row; overflow:hidden; min-height:0; }

  /* LEFT — Tree navigator */
  #mdt-app-nav {
    width:${IS_MOBILE ? "0" : "180px"}; flex-shrink:0; overflow-y:auto; overflow-x:hidden;
    border-right:1px solid var(--bdr); background:var(--bg1);
    scrollbar-width:thin; -webkit-overflow-scrolling:touch;
    transition:width .2s;
  }
  #mdt-app-nav.mobile-open { width:180px; }
  #mdt-app-nav::-webkit-scrollbar { width:4px; }
  #mdt-app-nav::-webkit-scrollbar-thumb { background:var(--bg3); }

  /* Nav section header (Storage, Background services…) */
  .mdt-app-section-hdr {
    padding:6px 10px 2px; font-size:10px; font-weight:600;
    color:var(--dim); font-family:var(--ui); text-transform:uppercase;
    letter-spacing:.06em; user-select:none; margin-top:4px;
  }
  /* Nav tree item */
  .mdt-app-nav-item {
    display:flex; align-items:center; gap:6px; padding:3px 8px 3px 16px;
    cursor:pointer; font-size:11px; font-family:var(--ui); color:var(--wht);
    border-radius:0; transition:background .1s; min-height:${IS_MOBILE?"28px":"22px"};
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-app-nav-item:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
  .mdt-app-nav-item.sel { background:var(--glow-selected, #094771); color:var(--glow-strong, #fff); }
  .mdt-app-nav-item .nav-icon { font-size:12px; flex-shrink:0; }
  /* Sub-items (like cookie domains) */
  .mdt-app-nav-item.sub { padding-left:28px; color:var(--dim); }
  .mdt-app-nav-item.sub.sel { color:var(--glow-strong, #fff); }

  /* RIGHT — Detail panel */
  #mdt-app-detail {
    flex:1; display:flex; flex-direction:column; overflow:hidden; min-height:0;
  }
  /* Detail toolbar */
  #mdt-app-toolbar {
    display:flex; align-items:center; gap:4px; padding:3px 8px;
    background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0;
    min-height:28px;
  }
  #mdt-app-filter {
    flex:1; background:var(--bg2); border:1px solid var(--bdr); border-radius:3px;
    color:var(--wht); padding:1px 8px; font-size:11px; font-family:var(--ui);
    outline:none; height:20px; -webkit-appearance:none;
  }
  #mdt-app-filter:focus { border-color:var(--acc); }
  #mdt-app-filter::placeholder { color:var(--dim); }
  .mdt-app-tbtn {
    background:transparent; border:1px solid transparent; border-radius:3px;
    color:var(--dim); cursor:pointer; padding:2px 6px; height:22px;
    display:flex; align-items:center; transition:all .12s;
    font-size:11px; font-family:var(--ui);
    -webkit-tap-highlight-color:transparent;
  }
  .mdt-app-tbtn:hover { color:var(--wht); border-color:var(--bdr); background:var(--bg3); }
  .mdt-app-tbtn.danger { color:var(--red); }
  .mdt-app-tbtn svg { width:13px; height:13px; }

  /* Table area */
  #mdt-app-table-wrap {
    flex:1; overflow:auto; scrollbar-width:thin; -webkit-overflow-scrolling:touch;
  }
  #mdt-app-table-wrap::-webkit-scrollbar { width:6px; height:6px; }
  #mdt-app-table-wrap::-webkit-scrollbar-thumb { background:var(--bg3); border-radius:3px; }
  .mdt-app-table {
    width:100%; border-collapse:collapse; font-size:11px;
    font-family:var(--mono); table-layout:auto;
  }
  .mdt-app-table th {
    position:sticky; top:0; background:var(--bg2); text-align:left;
    padding:3px 10px; color:var(--dim); font-size:10px; font-weight:600;
    font-family:var(--ui); border-bottom:1px solid var(--bdr);
    white-space:nowrap; user-select:none; z-index:1;
  }
  .mdt-app-table td {
    padding:3px 10px; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);
    max-width:240px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
    cursor:default; color:var(--wht);
  }
  .mdt-app-table tr:hover td { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
  .mdt-app-table tr.sel td { background:var(--glow-selected, #094771); }
  /* Detail/preview pane at bottom */
  #mdt-app-preview {
    flex-shrink:0; border-top:1px solid var(--bdr); background:var(--bg1);
    min-height:60px; max-height:30%; overflow:auto; padding:8px 12px;
    font-size:11px; font-family:var(--mono); color:var(--wht);
    scrollbar-width:thin;
  }
  #mdt-app-preview.hidden { display:none; }
  .mdt-app-empty {
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    height:100%; color:var(--dim); font-family:var(--ui); text-align:center; gap:6px;
  }
  .mdt-app-empty-icon { font-size:28px; opacity:.4; }
  .mdt-app-empty-title { font-size:12px; font-weight:600; color:var(--wht); opacity:.7; }
  .mdt-app-empty-sub { font-size:11px; }

  /* Mobile toggle for nav */
  #mdt-app-mob-toggle {
    display:${IS_MOBILE ? "flex" : "none"};
    align-items:center; gap:6px; padding:4px 10px;
    background:var(--bg2); border:0; border-bottom:1px solid var(--bdr);
    font-size:11px; font-family:var(--ui); color:var(--dim);
    cursor:pointer; -webkit-tap-highlight-color:transparent; flex-shrink:0;
  }
  #mdt-app-mob-toggle:hover { color:var(--wht); }

  /* Legacy compat */
  .mdt-scard,.mdt-scard-hdr,.mdt-sdel,.mdt-stable,.mdt-empty { display:none!important; }
  #mdt-stor-scroll { display:none!important; }

  /* ══════ UA PANEL ══════ */
  #mdt-ua-scroll { flex:1; overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; scrollbar-width:thin; -webkit-overflow-scrolling:touch; }
  .mdt-uarow { display:flex; align-items:flex-start; gap:10px; background:var(--bg1); border:1px solid var(--bdr); border-radius:4px; padding:8px 12px; }
  .mdt-uaicon { font-size:16px; flex-shrink:0; width:22px; text-align:center; }
  .mdt-ualbl { font-size:10px; text-transform:uppercase; letter-spacing:.06em; color:var(--dim); font-family:var(--ui); }
  .mdt-uaval { font-size:12px; color:var(--wht); word-break:break-word; margin-top:1px; }

  /* ══════ INSPECT ══════ */
  #mdt-iov { position:fixed; inset:0; z-index:2147483643; display:none; cursor:crosshair; }
  #mdt-iov.on { display:block; }
  #mdt-isel { position:fixed; pointer-events:none; z-index:2147483642; border:2px solid #4daafc; background:rgba(77,170,252,.10); display:none; box-sizing:border-box; border-radius:1px; box-shadow:0 0 0 1px rgba(0,0,0,.35); }
  #mdt-isel-lbl { position:fixed; pointer-events:none; z-index:2147483642; display:none; background:#4daafc; color:#0b1a2b; font:600 11px/20px var(--mono); padding:0 6px; border-radius:3px; white-space:nowrap; max-width:90vw; overflow:hidden; text-overflow:ellipsis; }
  #mdt-isel-lbl .mdt-tag, #mdt-isel-lbl .mdt-bc-cls, #mdt-isel-lbl .mdt-isel-sz { color:#0b1a2b; }
  #mdt-isel-lbl .mdt-isel-sz { font-weight:400; opacity:.75; }
  /* while picking the panel shrinks to a thin bar */
  #mdt-pickbar { display:none; align-items:center; gap:10px; padding:0 ${IS_MOBILE ? "14px" : "12px"}; height:${IS_MOBILE ? "44px" : "34px"}; background:var(--bg1); color:var(--acc); font-family:var(--ui); font-size:${IS_MOBILE ? "14px" : "12px"}; flex-shrink:0; }
  #mdt-pickbar-txt { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  #mdt-pickbar-cancel { border:1px solid var(--bdr); background:transparent; color:var(--wht); border-radius:4px; padding:${IS_MOBILE ? "6px 14px" : "3px 10px"}; font:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent; }
  #mdt-root.mdt-picking { height:auto !important; min-height:0 !important; }
  #mdt-root.mdt-picking #mdt-panels, #mdt-root.mdt-picking #mdt-topbar, #mdt-root.mdt-picking #mdt-handle { display:none !important; }
  #mdt-root.mdt-picking #mdt-pickbar { display:flex; }
  #mdt-closetoast { position:fixed; left:50%; bottom:${IS_IOS ? "calc(18px + env(safe-area-inset-bottom, 0px))" : "18px"}; transform:translate(-50%, 20px); opacity:0; pointer-events:none; z-index:2147483647; background:var(--bg); color:var(--wht); border:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.5); border-radius:8px; padding:10px 14px; font:${IS_MOBILE ? "14px" : "12px"}/1.4 var(--ui); max-width:min(92vw,420px); text-align:center; box-shadow:0 4px 18px rgba(0,0,0,.6); transition:opacity .2s, transform .2s; }
  #mdt-closetoast.on { opacity:1; transform:translate(-50%, 0); }
  #mdt-ihl { position:fixed; pointer-events:none; z-index:2147483644; border:1px dashed var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.08); display:none; }
  #mdt-itip { position:fixed; pointer-events:none; z-index:2147483645; background:var(--bg); border:1px solid var(--glow-outline, #569cd680); border-radius:4px; padding:4px 8px; font-size:11px; color:var(--wht); display:none; font-family:var(--mono); max-width:280px; }

  /* iPhone Safari: ensure keyboard doesn't overlap */
  /* ═══ PERF: containment & reduced motion ═══
     Limits the blast radius of reflow/repaint in the main panels.
     On slow devices this greatly reduces the cost of scrolling the
     console and the network list. */
  #mdt-root { contain: layout style; }
  .mdt-panel { contain: layout style; }
  #mdt-logwrap, #mdt-net-list {
    contain: strict; content-visibility: auto;
  }
  .mdt-log, .mdt-net-row, .mdt-src-line {
    contain: layout style;
    content-visibility: auto;
    contain-intrinsic-size: auto 22px;
  }

  /* Honour prefers-reduced-motion: no animations when the user
     has "reduce motion" enabled in the system. */
  @media (prefers-reduced-motion: reduce) {
    #mdt-root, #mdt-root *, #mdt-closetoast {
      animation-duration:0.01ms !important;
      transition-duration:0s !important;
      scroll-behavior:auto !important;
    }
  }

  /* ═══════════════════════════════════════════════════════════
     v4 — additions
  ═══════════════════════════════════════════════════════════ */
  /* 4.5.1: the log takes its height from its content on a computer (the prompt follows the last message),
     so it must not use size containment: contain:strict would collapse it to zero height. */
  #mdt-logwrap { scroll-behavior:auto; contain:layout paint style; content-visibility:visible; }
  #mdt-src-code { contain:none !important; content-visibility:visible !important; }

  /* Console entries */
  .mdt-le-body { flex:1; min-width:0; display:flex; flex-direction:column; }
  .mdt-le-body .mdt-le-msg { flex:none; }
  .mdt-le-meta { display:flex; flex-direction:column; align-items:flex-end; flex-shrink:0; gap:1px; }
  .mdt-le-ts { font-size:10px; color:var(--dim); font-family:var(--mono); white-space:nowrap; padding-top:3px; }
  .mdt-logentry.debug .mdt-le-msg { color:var(--glow-muted, #9e9e9e); }
  .mdt-logentry.restored { opacity:.6; }
  .mdt-logentry.input { border-left:2px solid transparent; cursor:pointer; }
  .mdt-in-pfx { color:var(--acc) !important; font-weight:700; }
  .mdt-in-code { color:var(--wht) !important; }
  .mdt-logentry.grp { cursor:pointer; }
  .mdt-grp-arrow { color:var(--dim); font-size:9px; margin-right:5px; display:inline-block; width:10px; }
  .mdt-lognav { padding:3px 10px; font-size:10px; font-family:var(--ui); color:var(--acc); background:rgba(var(--glow-accent-rgb, 86,156,214),.08); border-top:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.25); border-bottom:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.25); }
  .mdt-stk-line { white-space:pre; overflow:hidden; text-overflow:ellipsis; }
  .mdt-stk-line.link { cursor:pointer; }
  .mdt-stk-line.link:hover { color:var(--acc); text-decoration:underline; }
  .mdt-stk-more { color:var(--dim); font-style:italic; }
  .mdt-flash { background:rgba(var(--glow-accent-rgb, 86,156,214),.25) !important; transition:background .3s; }

  /* Object inspector */
  .mdt-i-tree { display:block; font-family:var(--mono); font-size:inherit; line-height:1.55; }
  .mdt-le-msg > .mdt-i-tree { display:inline-block; vertical-align:top; max-width:100%; }
  .mdt-i-head { display:inline-flex; align-items:baseline; cursor:pointer; white-space:pre-wrap; word-break:break-word; -webkit-tap-highlight-color:transparent; }
  .mdt-i-arrow { display:inline-block; width:12px; flex-shrink:0; font-size:8px; color:var(--dim); transition:transform .1s; }
  .mdt-i-arrow.leaf { visibility:hidden; }
  .mdt-i-tree.open > .mdt-i-head > .mdt-i-arrow { transform:rotate(90deg); }
  .mdt-i-kids { display:none; padding-left:14px; border-left:1px dotted rgba(var(--glow-ink-rgb, 255,255,255),.08); margin-left:4px; }
  .mdt-i-tree.open > .mdt-i-kids { display:block; }
  .mdt-i-key { color:var(--glow-property, #9cdcfe); } .mdt-i-key.dim { color:var(--glow-muted, #7a9fb8); opacity:.75; }
  .mdt-i-str { color:var(--glow-string, #ce9178); } .mdt-i-strtop { color:inherit; white-space:pre-wrap; }
  .mdt-i-num { color:var(--glow-number, #b5cea8); } .mdt-i-bool { color:var(--glow-keyword, #569cd6); } .mdt-i-null, .mdt-i-undef { color:var(--glow-muted, #8a8a8a); }
  .mdt-i-sym { color:var(--pur); } .mdt-i-fn { color:var(--glow-function, #dcdcaa); font-style:italic; } .mdt-i-fnkw { color:var(--glow-keyword, #569cd6); font-style:italic; }
  .mdt-i-cls { color:var(--grn); } .mdt-i-punc { color:var(--glow-muted, #a0a0a0); } .mdt-i-dim { color:var(--dim); }
  .mdt-i-err { color:var(--red); } .mdt-i-date { color:var(--org); } .mdt-i-re { color:var(--glow-regexp, #d16969); }
  .mdt-i-getter { color:var(--acc); cursor:pointer; text-decoration:underline dotted; }
  .mdt-i-more { color:var(--acc); cursor:pointer; padding:2px 0 2px 14px; font-family:var(--ui); font-size:11px; }
  .mdt-i-stack { margin:2px 0 4px 12px; font-size:10px; color:var(--dim); white-space:pre-wrap; }
  .mdt-i-node { cursor:pointer; border-radius:2px; padding:0 2px; }
  .mdt-i-node:hover { background:rgba(var(--glow-accent-rgb, 86,156,214),.18); }
  .mdt-i-tag { color:var(--glow-tag, #569cd6); } .mdt-i-attr { color:var(--glow-property, #9cdcfe); } .mdt-i-aval { color:var(--glow-string, #ce9178); }
  .mdt-i-menu { position:fixed; z-index:2147483647; background:var(--bg1); border:1px solid var(--glow-popover-border, #454545); border-radius:4px; box-shadow:0 4px 18px rgba(0,0,0,.6); padding:3px 0; min-width:200px; font-family:var(--ui); font-size:12px; }
  .mdt-i-menuitem { padding:${IS_MOBILE ? "10px 14px" : "5px 14px"}; color:var(--wht); cursor:pointer; }
  .mdt-i-menuitem:hover { background:var(--glow-selected, #094771); }
  .mdt-i-tablewrap { overflow-x:auto; max-width:100%; margin:2px 0; }
  .mdt-i-table { border-collapse:collapse; font-size:11px; font-family:var(--mono); }
  .mdt-i-table th, .mdt-i-table td { border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.12); padding:2px 8px; text-align:left; white-space:nowrap; max-width:260px; overflow:hidden; text-overflow:ellipsis; }
  .mdt-i-table th { background:var(--bg2); color:var(--wht); font-weight:600; }

  /* Autocomplete */

  /* Network */
  .mdt-net-chips { overflow-x:auto; flex-wrap:nowrap; scrollbar-width:none; }
  .mdt-net-chips::-webkit-scrollbar { display:none; }
  .mdt-net-preserve { display:flex; align-items:center; gap:4px; font-size:11px; color:var(--wht); font-family:var(--ui); white-space:nowrap; padding:0 6px; cursor:pointer; }
  .mdt-net-summary { flex-shrink:0; padding:3px 10px; font-size:10px; font-family:var(--ui); color:var(--dim); border-top:1px solid var(--bdr); background:var(--bg1); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mdt-net-row .nc-dim { color:var(--dim); font-size:11px; }
  .mdt-net-row .nc-time { font-size:11px; text-align:right; padding-right:4px; }
  .mdt-net-actions { display:flex; flex-wrap:wrap; gap:4px; padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
  .mdt-net-close { margin-left:auto; }
  .mdt-net-note { color:var(--dim); font-size:11px; font-family:var(--ui); padding:6px 0; font-style:italic; }
  .mdt-net-body { border:1px solid var(--bdr); border-radius:3px; margin-top:6px; overflow:auto; max-height:none; }
  .mdt-net-pre { margin:0; padding:6px 8px; font-family:var(--mono); font-size:11px; line-height:1.55; white-space:pre; }
  .mdt-net-line { min-height:1em; }
  .mdt-net-img { max-width:100%; max-height:300px; background:repeating-conic-gradient(var(--bg3, #3a3a3a) 0 25%, var(--bg2, #2a2a2a) 0 50%) 0 0/16px 16px; margin-top:6px; border:1px solid var(--bdr); }
  .mdt-net-preview { padding:4px 0; font-size:11px; }
  .mdt-dv.red { color:var(--red); } .mdt-dv.grn { color:var(--grn); } .mdt-dv.yel { color:var(--yel); }
  .mdt-tm-row { display:grid; grid-template-columns:${IS_MOBILE ? "120px" : "170px"} 1fr 70px; align-items:center; gap:8px; padding:4px 0; font-size:11px; font-family:var(--ui); }
  .mdt-tm-k { color:var(--wht); }
  .mdt-tm-track { position:relative; height:10px; background:var(--bg2); border-radius:2px; }
  .mdt-tm-bar { position:absolute; top:0; bottom:0; background:var(--acc); border-radius:2px; }
  .mdt-tm-v { text-align:right; color:var(--dim); font-family:var(--mono); }

  /* Styles pane */
  .mdt-style-src { float:right; font-size:10px; color:var(--dim); font-family:var(--ui); padding:2px 8px 0 4px; max-width:45%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .mdt-style-src.link { color:var(--acc); cursor:pointer; text-decoration:underline; text-underline-offset:2px; }
  .mdt-style-rule.overridden .mdt-style-prop, .mdt-style-rule.overridden .mdt-style-val { text-decoration:line-through; opacity:.55; }
  .mdt-style-imp { color:var(--pur); font-family:var(--mono); font-size:11px; }
  .mdt-style-inh { padding:6px 10px 2px; font-size:11px; font-family:var(--ui); color:var(--dim); border-top:1px solid var(--bdr); margin-top:4px; }
  .mdt-style-inh-sel { color:var(--acc); cursor:pointer; font-family:var(--mono); }
  .mdt-style-block.inherited { opacity:.85; }
  .mdt-style-note { padding:6px 10px; font-size:10px; color:var(--dim); font-family:var(--ui); font-style:italic; }

  /* Layout pane + overlays */
  .mdt-layout-sec { padding:4px 10px 8px; border-bottom:1px solid var(--bdr); }
  .mdt-layout-sub { font-size:10px; color:var(--dim); font-family:var(--ui); text-transform:uppercase; letter-spacing:.05em; margin:8px 0 2px; }
  .mdt-layout-item { padding:2px 0; }
  .mdt-layout-sel { font-family:var(--mono); color:var(--acc); cursor:pointer; font-size:11px; }
  #mdt-grid-ov { position:fixed; inset:0; pointer-events:none; z-index:2147483642; display:none; }
  .mdt-ov-box { position:fixed; border:1px dashed var(--pur); box-sizing:border-box; }
  .mdt-ov-box.flex { border-color:var(--grn); }
  .mdt-ov-tag { position:fixed; font:10px/14px system-ui,sans-serif; background:var(--pur); color:var(--glow-on-fill, #111); padding:0 5px; border-radius:2px; white-space:nowrap; }
  .mdt-ov-line { position:fixed; background:transparent; }
  .mdt-ov-line.v { width:0; border-left:1px dashed var(--pur); }
  .mdt-ov-line.h { height:0; border-top:1px dashed var(--pur); }
  .mdt-ov-num { position:fixed; font:9px/12px system-ui,sans-serif; background:var(--bg1); color:var(--pur); border:1px solid var(--pur); padding:0 3px; border-radius:2px; }
  .mdt-ov-gap { position:fixed; background:repeating-linear-gradient(45deg, rgba(197,134,192,.25) 0 3px, transparent 3px 7px); }
  .mdt-ov-item { position:fixed; border:1px dashed rgba(78,201,176,.8); background:rgba(78,201,176,.08); box-sizing:border-box; }

  /* Sources (virtualised) */
  .mdt-src-virtual { position:relative; min-width:100%; }
  .mdt-src-virtual .mdt-src-line { position:absolute; left:0; min-width:100%; height:${IS_MOBILE ? "22px" : "19px"}; white-space:pre; content-visibility:visible; contain:none; }
  .mdt-src-virtual .mdt-src-ln { width:var(--ln-w, 40px); }
  .mdt-src-line.hl { background:rgba(255,213,0,.16) !important; }
  /* 4.4 Sources: the virtual view never shrinks, the editor is the only scroller */
  #mdt-src-code.mdt-virt { display:block !important; flex:0 0 auto !important; min-height:100% !important; height:auto !important; overflow:visible !important; }
  #mdt-src-code.mdt-virt > .mdt-src-virtual { flex:none; }
  /* 4.5 Explain on errors can be hidden (Console settings) */
  #mdt-root.mdt-ai-nobub .mdt-ai-ask { display:none !important; }
  .mdt-con-hd { width:100%; font:600 10px var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); padding:8px 0 3px; margin-top:4px; border-top:1px solid var(--bdr); }
    .mdt-src-trunc { color:var(--org); font-family:var(--ui); font-size:10px; }
  .mdt-src-banner { position:sticky; top:0; z-index:2; display:flex; align-items:center; gap:8px; padding:5px 10px; font-size:11px; font-family:var(--ui); color:var(--wht); background:var(--bg3, #3a3d41); border-bottom:1px solid var(--bdr); }
  .mdt-src-findbar { display:none; align-items:center; gap:4px; padding:3px 6px; background:var(--bg1); border-bottom:1px solid var(--bdr); flex-shrink:0; }
  .mdt-src-findbar.on { display:flex; }
  .mdt-src-findbar .mdt-tbinput { flex:1; min-width:60px; }
  .mdt-src-findinfo { font-size:10px; color:var(--dim); font-family:var(--ui); min-width:44px; text-align:center; }
  .mdt-src-tool { margin-left:2px; }

  /* Debugger */
  .mdt-watch-val { flex:1; min-width:0; overflow:hidden; font-family:var(--mono); font-size:11px; }
  #mdt-dbg-status { line-height:1.45; white-space:normal; }

  /* Application */
  .mdt-app-edit { width:100%; box-sizing:border-box; background:var(--bg2); color:var(--wht); border:1px solid var(--acc); border-radius:2px; font-family:var(--mono); font-size:${IS_MOBILE ? "16px" : "11px"}; padding:2px 4px; outline:none; }
  textarea.mdt-app-edit { min-height:70px; resize:vertical; }
  .mdt-app-addrow td { background:var(--bg1); }
  .mdt-app-addrow .mdt-app-edit { border-color:var(--bdr); }
  .mdt-app-hint { padding:6px 10px; font-size:10px; color:var(--dim); font-family:var(--ui); }
  .mdt-idb-db { padding:4px 10px 8px; border-bottom:1px solid var(--bdr); }
  .mdt-idb-db .mdt-chip { margin:2px 4px 2px 0; }
  .mdt-idb-rec { padding:2px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03); font-size:11px; }

  /* Plugins */
  .mdt-tab-plugin svg { color:var(--pur); }
  .mdt-plugin-panel { overflow:hidden; }
  .mdt-plugin-toolbar { flex-wrap:wrap; }
  .mdt-plugin-split { display:flex; flex:1; min-height:0; flex-direction:${IS_MOBILE ? "column" : "row"}; }
  .mdt-plugin-left { flex:${IS_MOBILE ? "1 1 50%" : "1 1 55%"}; overflow:auto; min-height:0; min-width:0; border-${IS_MOBILE ? "bottom" : "right"}:1px solid var(--bdr); -webkit-overflow-scrolling:touch; }
  .mdt-plugin-right { flex:1 1 45%; overflow:auto; min-height:0; min-width:0; -webkit-overflow-scrolling:touch; }
  .mdt-plugin-section { padding:0 10px 8px; }
  .mdt-plugin-empty { padding:24px 16px; text-align:center; color:var(--dim); font-family:var(--ui); font-size:12px; line-height:1.6; }
  .mdt-plugin-badge { display:inline-block; font:10px/15px var(--ui); color:var(--glow-on-fill, #111); background:var(--grn); border-radius:8px; padding:0 6px; margin-left:6px; }
  .mdt-plugin-error { padding:16px; color:var(--red); font-family:var(--ui); font-size:12px; }

  /* Toast */
  .mdt-toast { position:absolute; left:50%; bottom:58px; transform:translateX(-50%) translateY(10px); opacity:0; pointer-events:none; background:var(--bg3, #3a3d41); color:var(--wht); border:1px solid var(--glow-popover-border, #555); border-radius:14px; padding:5px 14px; font:12px var(--ui); transition:opacity .2s, transform .2s; z-index:20; white-space:nowrap; }
  .mdt-toast.on { opacity:1; transform:translateX(-50%) translateY(0); }
  .mdt-log-more { padding:5px 10px; font-size:11px; font-family:var(--ui); color:var(--acc); cursor:pointer; text-align:center; border-bottom:1px solid var(--bdr); background:var(--bg1); }
  /* Compact controls keep their visual grouping while using the full row for taps. */
  #mdt-root { color-scheme:var(--glow-scheme, dark); -webkit-text-size-adjust:100%; text-size-adjust:100%; }
  #mdt-root button { touch-action:manipulation; }
  #mdt-root :is(button, input, textarea, select, [tabindex]):focus-visible {
    outline:2px solid var(--acc, #84bced); outline-offset:-2px;
  }
  #mdt-root button:not(:disabled):active { background-color:rgba(var(--glow-accent-rgb, 86,156,214),.21); color:var(--glow-strong, #f1f7ff); }
  .mdt-filetab-close { border:0; background:transparent; font:inherit; }
  #mdt-root button:disabled { cursor:default; opacity:.55; }
  #mdt-root .mdt-chip { white-space:nowrap; }
  #mdt-root :is(#mdt-logwrap, #mdt-net-list, #mdt-net-detail-body, #mdt-tabmenu,
    #mdt-src-code, #mdt-app-table-wrap, #mdt-con-settings, .mdt-plugin-panel) {
    overscroll-behavior:contain;
  }
  #mdt-tabstrip, #mdt-keys, #mdt-net-detail-tabs { overscroll-behavior-inline:contain; }
  .mdt-net-row { contain-intrinsic-size:auto 28px; }
  .mdt-logentry { content-visibility:auto; contain-intrinsic-size:auto 30px; }
  .mdt-dom-more { margin:4px 10px; }
  .mdt-net-note { overflow-wrap:anywhere; }
  .mdt-net-actions { overflow-x:auto; overscroll-behavior-inline:contain; }
  .mdt-con-ck { white-space:normal; min-height:29px; }
  #mdt-con-settings { max-height:min(42%, 270px); overflow:auto; align-content:flex-start; }
  #mdt-root.glow-keyboard { --glow-safe-bottom:0px; }
  @media (pointer:coarse) {
    #mdt-topbar button { min-height:35px; }
    #mdt-tabstrip .mdt-tab { min-width:44px; }
    #mdt-tbactions > button { min-width:36px; }
    #mdt-con-toolbar { height:auto; min-height:38px; overflow:auto hidden; }
    #mdt-con-toolbar .mdt-con-tbtn { min-width:32px; height:34px; }
    #mdt-con-toolbar .mdt-con-sep { margin:0; }
    #mdt-con-filter-field, #mdt-con-filter { min-width:55px; }
    #mdt-con-levels { max-width:108px; text-overflow:ellipsis; }
    .mdt-tabm-arr, .mdt-tabm-grip { min-width:35px; min-height:36px; display:inline-flex; align-items:center; justify-content:center; }
    .mdt-con-ck input[type=checkbox] { width:17px; height:17px; }
    .mdt-tbtn, .mdt-app-tbtn, .mdt-ndt, .mdt-snip-act { min-height:30px; }
    .mdt-dom-menubtn { min-width:32px; }
    .mdt-drow2 { min-height:29px; -webkit-touch-callout:none; user-select:none; -webkit-user-select:none; }
    .mdt-drow2 .mdt-dtog { min-height:26px; min-width:24px; }
    button.mdt-dtog { border:0; background:transparent; color:inherit; padding:0; touch-action:manipulation; }
  }
  ${IS_IOS ? `
    #mdt-root :is(input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea, [contenteditable=true]) {
      font-size:16px;
    }
    #mdt-repl-hl, #mdt-root #mdt-repl { font-size:16px; line-height:21px; }
    #mdt-con-filter, #mdt-con-levels { height:30px; }
    #mdt-root select { font-size:16px; }
    #mdt-root.glow-keyboard #mdt-repl-ed { max-height:min(80px, 30dvh); }
    @media (orientation:landscape) and (max-height:560px) {
      #mdt-handle { height:26px; }
      #mdt-root:not(.mdt-picking) { height:68dvh; }
      #mdt-con-settings { max-height:48%; }
      .mdt-tabm-row { min-height:40px; }
    }
  ` : ""}
  `;
  };
})();

/**
 * MobiDevTools v3 — Beautify module
 *
 * Syntax highlighters and pretty-printers for the three languages displayed
 * in the Sources panel: JavaScript, CSS, and HTML.
 *
 * Public API (assigned to modules.MDT_BEAUTIFY):
 *
 *   highlightJS  (container, line)  — append coloured spans (.tok-*) to `container`
 *   highlightCSS (container, line)
 *   highlightHTML(container, line)
 *
 *   prettifyJS  (src) → string   — token-based reformat (meaning never changes)
 *   prettifyCSS (src) → string
 *   prettifyHTML(src) → string   — tolerant of malformed input, preserves <pre>/<script>/<style>/<textarea> bodies
 *
 * Token classes (.tok-cmt / .tok-str / .tok-num / .tok-kw / .tok-cls /
 *  .tok-fn / .tok-prop / .tok-op / .tok-rx) are styled by styles.js.
 *
 * No DOM tree assumptions, no extension-wide state, no network calls.
 */
"use strict";

(function () {
  if (modules.MDT_BEAUTIFY) return;

  /* DOM micro-helpers — self-contained so the module has no external deps */
  function sp(cls, text) {
    var s = document.createElement("span");
    if (cls) s.className = cls;
    if (text !== undefined) s.textContent = text;
    return s;
  }
  function tx(text) {
    return document.createTextNode(String(text));
  }

  /* ── JavaScript ──────────────────────────────────────────────── */

  function tokenizeJS(line) {
    /* Single-pass tokenizer. Tracks whether the previous "op" ended with "."
       so that bare identifiers after a dot are classified as "prop". */
    var tokens = [], pos = 0, lastWasDot = false;
    var patterns = [
      ["cmt",   /^\/\/.*/],
      ["str",   /^(['"`])(?:\\.|(?!\1)[^\\])*\1/],
      ["rx",    /^\/(?:[^\/\\\n]|\\.)+\/[gimsuy]*/],
      ["num",   /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/],
      ["kw",    /^\b(const|let|var|function|class|return|if|else|for|while|do|switch|case|break|continue|try|catch|finally|throw|new|typeof|instanceof|null|undefined|true|false|this|super|async|await|import|export|from|default|extends|static|of|in|yield|delete|void)\b/],
      ["cls",   /^\b([A-Z][A-Za-z0-9_]*)\b/],
      ["ident", /^\b([a-z_$][a-zA-Z0-9_$]*)\b/],
      ["op",    /^[=!<>+\-*/%&|^~?:,;.[\]{}()]+/],
    ];
    while (pos < line.length) {
      var matched = false;
      for (var p = 0; p < patterns.length; p++) {
        var cls = patterns[p][0], rx = patterns[p][1];
        var m = line.slice(pos).match(rx);
        if (!m) continue;
        var realCls = cls;
        if (cls === "ident") {
          if (lastWasDot) realCls = "prop";
          else if (/\s*\(/.test(line.slice(pos + m[0].length))) realCls = "fn";
          else realCls = "";
        }
        if (cls === "op") lastWasDot = m[0].endsWith(".");
        else if (cls !== "") lastWasDot = false;
        tokens.push([realCls, m[0]]);
        pos += m[0].length;
        matched = true;
        break;
      }
      if (!matched) {
        lastWasDot = false;
        tokens.push(["", line[pos]]);
        pos++;
      }
    }
    return tokens;
  }

  function highlightJS(container, line) {
    var tokens = tokenizeJS(line);
    for (var i = 0; i < tokens.length; i++) {
      var cls = tokens[i][0], text = tokens[i][1];
      container.appendChild(cls ? sp("tok-" + cls, text) : tx(text));
    }
  }

  /* 4.4: token-based pretty-printer. It never changes the meaning of the code
     (tested by comparing the syntax tree before and after on real libraries):
     strings, template literals (with nested ${}), regular expressions and
     comments are copied verbatim; only whitespace between tokens changes.
     Lines already formatted by the author are kept (no doubled lines). */
  var JS_PUNCT = [">>>=", "...", "===", "!==", "**=", "<<=", ">>=", ">>>", "&&=", "||=", "??=",
    "=>", "==", "!=", "<=", ">=", "&&", "||", "??", "?.", "++", "--", "+=", "-=", "*=", "/=", "%=",
    "&=", "|=", "^=", "**", "<<", ">>"];
  var JS_SPACED = new Set(["=", "+=", "-=", "*=", "/=", "%=", "**=", "<<=", ">>=", ">>>=", "&=", "|=", "^=",
    "&&=", "||=", "??=", "==", "===", "!=", "!==", "<", ">", "<=", ">=", "&&", "||", "??", "=>",
    "+", "-", "*", "/", "%", "**", "&", "|", "^", "<<", ">>", ">>>"]);
  var JS_BEFORE_REGEX = new Set(["return", "typeof", "case", "do", "else", "in", "of", "new", "delete",
    "void", "throw", "instanceof", "yield", "await"]);
  var JS_KW_PAREN = new Set(["if", "for", "while", "switch", "catch", "with", "return", "typeof", "await", "yield"]);
  var RX_NUM = /(?:0[xXbBoO][\da-fA-F_]+n?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?n?)/y;
  var RX_ID = /[A-Za-z_$#\\\u0080-￿][\w$\\\u0080-￿]*/y;

  /* scan helpers: return the index just after the construct */
  function skipString(s, i) {
    var q = s[i]; i++;
    while (i < s.length) { var c = s[i]; if (c === "\\") { i += 2; continue; } i++; if (c === q || c === "\n") break; }
    return i;
  }
  function skipTemplate(s, i) {
    i++;
    while (i < s.length) {
      var c = s[i];
      if (c === "\\") { i += 2; continue; }
      if (c === "`") return i + 1;
      if (c === "$" && s[i + 1] === "{") { i = skipCodeBlock(s, i + 2); continue; }
      i++;
    }
    return i;
  }
  function skipCodeBlock(s, i) {
    /* inside ${ ... }: until the matching } (strings, templates, comments aware) */
    var depth = 1, pc = "(", pw = "";   /* previous significant char / word: decides "/" = regex or division */
    while (i < s.length) {
      var c = s[i];
      if (c === " " || c === "\t" || c === "\n" || c === "\r") { i++; continue; }
      if (c === "'" || c === '"') { i = skipString(s, i); pc = "a"; pw = ""; continue; }
      if (c === "`") { i = skipTemplate(s, i); pc = "a"; pw = ""; continue; }
      if (c === "/" && s[i + 1] === "*") { var e = s.indexOf("*/", i + 2); i = e < 0 ? s.length : e + 2; continue; }
      if (c === "/" && s[i + 1] === "/") { var n = s.indexOf("\n", i); i = n < 0 ? s.length : n; continue; }
      if (c === "/" && ((!/[\w$)\]}]/.test(pc) && pc !== "+" && pc !== "-") || JS_BEFORE_REGEX.has(pw) || pc === "(")) { i = skipRegex(s, i); pc = "a"; pw = ""; continue; }
      if (/[\w$]/.test(c)) { var j = i; while (j < s.length && /[\w$]/.test(s[j])) j++; pw = s.slice(i, j); pc = "a"; i = j; continue; }
      if (c === "{") depth++;
      else if (c === "}") { depth--; if (!depth) return i + 1; }
      pc = c; pw = ""; i++;
    }
    return i;
  }
  function skipRegex(s, i) {
    var cls = false; i++;
    while (i < s.length) {
      var c = s[i];
      if (c === "\\") { i += 2; continue; }
      if (c === "\n") return i;
      i++;
      if (cls) { if (c === "]") cls = false; }
      else if (c === "[") cls = true;
      else if (c === "/") break;
    }
    while (i < s.length && /[\w$]/.test(s[i])) i++;
    return i;
  }
  function lexJS(src) {
    /* tokens: {t:type, v:text, nl:newlines before, ws:space before}
       types: w (word), n (number), s (string/template/regex), p (punct), c (comment), lc (line comment) */
    var toks = [], i = 0, n = src.length, nl = 0, ws = false, prev = null;
    while (i < n) {
      var c = src[i];
      if (c === "\n") { nl++; ws = true; i++; continue; }
      if (c === " " || c === "\t" || c === "\r" || c === "\f" || c === "\v" || c === " " || c === "﻿" || c === " " || c === " ") { ws = true; i++; continue; }
      var start = i, t = "", v = "";
      if ((c === "/" && src[i + 1] === "/") || (i === 0 && c === "#" && src[1] === "!")) { var e1 = src.indexOf("\n", i); i = e1 < 0 ? n : e1; t = "lc"; }
      else if (c === "/" && src[i + 1] === "*") { var e2 = src.indexOf("*/", i + 2); i = e2 < 0 ? n : e2 + 2; t = "c"; }
      else if (c === "'" || c === '"') { i = skipString(src, i); t = "s"; }
      else if (c === "`") { i = skipTemplate(src, i); t = "s"; }
      else if (c === "/" && (!prev || (prev.t === "p" && prev.v !== ")" && prev.v !== "]" && prev.v !== "}" && prev.v !== "++" && prev.v !== "--") || (prev.t === "w" && JS_BEFORE_REGEX.has(prev.v)))) { i = skipRegex(src, i); t = "s"; }
      else {
        RX_NUM.lastIndex = i; RX_ID.lastIndex = i;
        var m;
        if (((c >= "0" && c <= "9") || (c === "." && src[i + 1] >= "0" && src[i + 1] <= "9")) && (m = RX_NUM.exec(src))) { i += m[0].length; t = "n"; }
        else if ((m = RX_ID.exec(src))) { i += m[0].length; t = "w"; }
        else {
          t = "p"; v = c;
          for (var k = 0; k < JS_PUNCT.length; k++) {
            var P = JS_PUNCT[k];
            if (src.startsWith(P, i) && !(P === "?." && src[i + 2] >= "0" && src[i + 2] <= "9")) { v = P; break; }
          }
          i += v.length;
        }
      }
      var tok = { t: t, v: v || src.slice(start, i), nl: nl, ws: ws };
      toks.push(tok);
      if (t !== "c" && t !== "lc") prev = tok;
      nl = 0; ws = false;
    }
    return toks;
  }
  function prettifyJS(src) {
    var toks = lexJS(String(src));
    var out = [], line = "", indent = 0, pend = 0;  /* pend: 0 none, 1 newline, 2 blank line */
    var stack = [];          /* open brackets: {c:"{"|"("|"[", obj:bool, q:ternaries} */
    var prev = null;         /* previous significant token */
    var top = function () { return stack.length ? stack[stack.length - 1] : null; };
    var parenDepth = function () { var d = 0; for (var j = stack.length - 1; j >= 0 && stack[j].c !== "{"; j--) d++; return d; };
    function flush() { out.push(line.replace(/[ \t]+$/, "")); line = ""; }
    function emit(text, space) {
      if (pend) {
        if (line.trim() || out.length) { flush(); if (pend === 2 && out[out.length - 1] !== "") out.push(""); }
        else line = "";
        line = "  ".repeat(Math.max(0, indent)); pend = 0;
      } else if (space && line && !/\s$/.test(line)) line += " ";
      line += text;
    }
    var nextSig = function (j) { for (j++; j < toks.length; j++) if (toks[j].t !== "c" && toks[j].t !== "lc") return toks[j]; return null; };
    function unaryCtx(p) { return !p || (p.t === "p" && p.v !== ")" && p.v !== "]" && p.v !== "}" && p.v !== "++" && p.v !== "--") || (p.t === "w" && JS_BEFORE_REGEX.has(p.v)); }
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i], v = tk.v, t = tk.t;
      /* keep the author's own line breaks (one blank line at most), outside ( ) [ ] */
      if (tk.nl && out.length + line.length > 0 && parenDepth() === 0 && v !== "}" ) {
        var tp = top();
        if (!(tp && tp.c === "{" && tp.obj && v === ",")) pend = Math.max(pend, tk.nl > 1 ? 2 : 1);
      }
      if (t === "lc" || t === "c") {
        emit(v, !!line.trim());
        if (t === "lc" || /\n/.test(v) || (toks[i + 1] && toks[i + 1].nl)) pend = Math.max(pend, 1);
        continue;
      }
      var space = false;
      if (prev) {
        var pv = prev.v, pt = prev.t;
        if ((pt === "w" || pt === "n" || pt === "s") && (t === "w" || t === "n" || t === "s")) space = true;
        else if (t === "w" && (pv === ")" || pv === "]" || pv === "}")) space = true;
        else if (pv === "," || pv === ";") space = true;
        else if (v === "{" && (pv === ")" || pt === "w" || pv === "=>")) space = true;
        else if (v === "(" && pt === "w" && JS_KW_PAREN.has(pv)) space = true;
        else if (JS_SPACED.has(pv) && prev.bin) space = true;
        else if (pv === "?" && prev.tern) space = true;
        else if (pv === ":" && prev.colon) space = true;
        else if (tk.ws && !(t === "p" && /^[.,;)\]]$|^\?\.$/.test(v)) && !(pt === "p" && /^[(\[.!~]$|^\.\.\.$|^\?\.$/.test(pv))) space = true;
      }
      if (t === "p") {
        if (v === "{") {
          var obj = !prev || (prev.t === "p" && prev.v !== ")" && prev.v !== "=>" && prev.v !== ";" && prev.v !== "}" ) || (prev.t === "w" && (prev.v === "return" || prev.v === "case"));
          if (toks[i + 1] && toks[i + 1].t === "p" && toks[i + 1].v === "}") { emit("{}", space); i++; prev = toks[i]; continue; }
          emit("{", space); stack.push({ c: "{", obj: obj, q: 0 }); indent++; pend = Math.max(pend, 1);
        } else if (v === "}") {
          while (stack.length && stack[stack.length - 1].c !== "{") stack.pop();
          stack.pop(); indent = Math.max(0, indent - 1);
          pend = Math.max(pend, 1); emit("}", false);
          var nx2 = nextSig(i);
          if (nx2 && (nx2.v === "else" || nx2.v === "catch" || nx2.v === "finally" || nx2.v === "while")) { /* same line: "} else {" */ }
          else if (nx2 && nx2.t === "p" && /^[)\],;.:?([]$|^\?\.$/.test(nx2.v)) { /* same line */ }
          else if (nx2 && JS_SPACED.has(nx2.v)) { /* expression continues */ }
          else pend = 1;
        } else if (v === "(" || v === "[") {
          emit(v, space); stack.push({ c: v, obj: false, q: 0 });
        } else if (v === ")" || v === "]") {
          while (stack.length && stack[stack.length - 1].c === "{") { stack.pop(); indent = Math.max(0, indent - 1); }
          stack.pop(); emit(v, false);
        } else if (v === ";") {
          emit(";", false);
          if (parenDepth() === 0) pend = Math.max(pend, 1);
        } else if (v === ",") {
          emit(",", false);
          var tp2 = top(); if (tp2 && tp2.c === "{" && tp2.obj) pend = Math.max(pend, 1);
        } else if (v === "?") {
          var tq = top(); if (tq) tq.q++; else stack.q = (stack.q || 0) + 1;
          tk.tern = true; emit("?", true);
        } else if (v === ":") {
          var tc = top(), isT = tc ? tc.q > 0 : (stack.q > 0);
          if (isT) { if (tc) tc.q--; else stack.q--; emit(":", true); }
          else emit(":", false);
          tk.colon = true;
        } else if (JS_SPACED.has(v) && !((v === "+" || v === "-") && unaryCtx(prev))) {
          tk.bin = true; emit(v, true);
        } else emit(v, (v === "." && prev && prev.t === "n" && /^\d+$/.test(prev.v)) ? true : (space && v !== "." && v !== "?."));
      } else emit(v, space);
      prev = tk;
    }
    if (line.trim()) flush();
    return out.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  /* ── CSS ─────────────────────────────────────────────────────── */

  function highlightCSS(container, line) {
    var propRx = /^(\s*)([\w-]+)\s*:\s*(.*?)(;?)$/;
    if (/\/\*.*/.test(line.trim())) {
      container.appendChild(sp("tok-cmt", line));
      return;
    }
    var m = line.match(propRx);
    if (m) {
      container.appendChild(tx(m[1]));
      container.appendChild(sp("tok-prop", m[2]));
      container.appendChild(tx(": "));
      container.appendChild(sp("tok-str", m[3]));
      container.appendChild(tx(m[4]));
      return;
    }
    container.appendChild(sp("tok-fn", line));
  }

  function prettifyCSS(src) {
    /* 4.4: strings, comments and (...) — e.g. url(data:…;base64,…) — are copied
       verbatim; one declaration per line, blank line between rules. */
    src = String(src);
    var out = [], line = "", indent = 0, paren = 0, i = 0, n = src.length, ws = false;
    var ind = function () { return "  ".repeat(Math.max(0, indent)); };
    function nl() { var l = line.replace(/\s+$/, ""); if (l.trim()) out.push(l); line = ""; }
    function put(text) { if (!line) line = ind(); else if (ws && !/[\s(]$/.test(line)) line += " "; line += text; ws = false; }
    while (i < n) {
      var c = src[i];
      if (c === "/" && src[i + 1] === "*") {
        var e = src.indexOf("*/", i + 2); e = e < 0 ? n : e + 2;
        if (paren) put(src.slice(i, e)); else { nl(); put(src.slice(i, e)); nl(); }
        i = e; continue;
      }
      if (c === '"' || c === "'") {
        var j = i + 1;
        while (j < n && src[j] !== c && src[j] !== "\n") { if (src[j] === "\\") j++; j++; }
        put(src.slice(i, j + 1)); i = j + 1; continue;
      }
      if (/\s/.test(c)) { ws = true; i++; continue; }
      if (c === "(") { paren++; put("("); i++; continue; }
      if (c === ")") { paren = Math.max(0, paren - 1); ws = false; line += ")"; i++; continue; }
      if (!paren && c === "{") {
        ws = true; put("{"); nl(); indent++; i++; continue;
      }
      if (!paren && c === ";") { line += ";"; nl(); ws = false; i++; continue; }
      if (!paren && c === "}") {
        nl(); indent = Math.max(0, indent - 1); put("}"); nl();
        if (indent === 0) out.push("");
        i++; continue;
      }
      put(c); i++;
      /* the rest of a plain word in one go (fast path for big files) */
      while (i < n && /[^\s{};()"'\/]/.test(src[i])) line += src[i++];
    }
    nl();
    while (out.length && out[out.length - 1] === "") out.pop();
    return out.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  /* ── HTML ────────────────────────────────────────────────────── */

  function highlightHTML(container, line) {
    /* Per-line tokenization. Matches in order:
         1) <!-- comment -->
         2) <tag attr="v">  or  </tag>
         3) plain text between tags */
    var tagRx = /(<!--[\s\S]*?-->)|(<\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?>)|([^<]+)/g;
    var m;
    while ((m = tagRx.exec(line)) !== null) {
      if (m[1]) {
        container.appendChild(sp("tok-cmt", m[1]));
      } else if (m[2]) {
        container.appendChild(sp("tok-op", m[2]));
        container.appendChild(sp("tok-fn", m[3]));
        if (m[4]) {
          var attrRx = /(\s+)([\w:-]+)(?:(=)("[^"]*"|'[^']*'|[^\s>]+))?/g;
          var am;
          while ((am = attrRx.exec(m[4])) !== null) {
            container.appendChild(tx(am[1]));
            container.appendChild(sp("tok-prop", am[2]));
            if (am[3]) {
              container.appendChild(sp("tok-op", am[3]));
              container.appendChild(sp("tok-str", am[4]));
            }
          }
        }
        container.appendChild(sp("tok-op", m[5]));
      } else if (m[6]) {
        container.appendChild(tx(m[6]));
      }
    }
  }

  var VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  var PRESERVE_TAGS = new Set(["pre", "script", "style", "textarea"]);

  /* end of a tag, ignoring ">" inside quoted attribute values */
  function tagEnd(src, i) {
    var q = "";
    for (var j = i + 1; j < src.length; j++) {
      var c = src[j];
      if (q) { if (c === q) q = ""; }
      else if (c === '"' || c === "'") q = c;
      else if (c === ">") return j;
      else if (c === "<" && j > i + 1 && /^<[a-zA-Z\/!]/.test(src.substr(j, 2))) return j - 1; /* broken tag */
    }
    return -1;
  }
  function prettifyHTML(src) {
    /* Tag-level pretty printer. Tolerant of malformed input — never throws.
       Preserves verbatim the contents of <pre>/<script>/<style>/<textarea>. */
    var out = "", indent = 0, i = 0, n = src.length;
    var ind = function () { return "  ".repeat(indent); };

    while (i < n) {
      if (src[i] !== "<") {
        var next = src.indexOf("<", i);
        var text = (next === -1 ? src.slice(i) : src.slice(i, next)).trim();
        if (text) out += "\n" + ind() + text;
        i = next === -1 ? n : next;
        continue;
      }

      /* Comment */
      if (src.substr(i, 4) === "<!--") {
        var endC = src.indexOf("-->", i);
        if (endC === -1) { out += src.slice(i); break; }
        out += "\n" + ind() + src.slice(i, endC + 3);
        i = endC + 3;
        continue;
      }

      /* DOCTYPE / processing instruction — emit verbatim */
      if (src[i + 1] === "!" || src[i + 1] === "?") {
        var endP = src.indexOf(">", i);
        if (endP === -1) { out += src.slice(i); break; }
        out += (out ? "\n" : "") + ind() + src.slice(i, endP + 1);
        i = endP + 1;
        continue;
      }

      /* Tag */
      var endT = tagEnd(src, i);
      if (endT === -1) { out += src.slice(i); break; }
      var tag = src.slice(i, endT + 1);
      var closing = tag[1] === "/";
      var nameMatch = tag.match(/^<\/?([a-zA-Z][\w-]*)/);
      var tagName = nameMatch ? nameMatch[1].toLowerCase() : "";
      var selfClose = tag.endsWith("/>") || VOID_TAGS.has(tagName);

      if (closing) {
        indent = Math.max(0, indent - 1);
        out += "\n" + ind() + tag;
      } else {
        out += (out ? "\n" : "") + ind() + tag;
        if (!selfClose) indent++;
      }
      i = endT + 1;

      /* Preserve raw content for special tags */
      if (!closing && !selfClose && PRESERVE_TAGS.has(tagName)) {
        var closeRx = new RegExp("</" + tagName + "\\s*>", "i");
        var rest = src.slice(i);
        var cm = rest.match(closeRx);
        if (cm) {
          var body = rest.slice(0, cm.index);
          /* 4.4: inline <script>/<style> bodies are formatted too (JS/CSS only) */
          var isJs = tagName === "script" && !/\ssrc\s*=/i.test(tag) && (!/\stype\s*=/i.test(tag) || /type\s*=\s*["']?(text\/javascript|module|application\/javascript)/i.test(tag));
          if ((isJs || tagName === "style") && body.trim()) {
            var f = "";
            try { f = isJs ? prettifyJS(body) : prettifyCSS(body); } catch (e) { f = ""; }
            if (f) body = "\n" + f.split("\n").map(function (l) { return l ? ind() + l : l; }).join("\n");
          }
          out += body;
          indent = Math.max(0, indent - 1);
          out += "\n" + ind() + cm[0];
          i += cm.index + cm[0].length;
        }
      }
    }
    return out.replace(/^\n/, "").replace(/\n{3,}/g, "\n\n");
  }

  /* ── Export ──────────────────────────────────────────────────── */

  modules.MDT_BEAUTIFY = {
    highlightJS: highlightJS,
    highlightCSS: highlightCSS,
    highlightHTML: highlightHTML,
    prettifyJS: prettifyJS,
    prettifyCSS: prettifyCSS,
    prettifyHTML: prettifyHTML
  };
})();

/**
 * MobiDevTools 4.5 - AI that explains console errors (modules.MDT_AI)
 *
 * Like Chrome's "Understand this error": the explanation opens in the console,
 * right under the error. Nothing else: no side panel, no separate assistant.
 *
 *  1. Quick explanation (always available, works offline): a local library of
 *     rules recognises the most common browser errors and warnings and explains
 *     what happened, why, and how to fix it. Nothing leaves the browser.
 *  2. On-device AI (optional, OFF by default): a code model that runs inside
 *     Firefox's own machine-learning engine, on the user's computer. No account,
 *     no API key, no server: the question and the code never leave the browser.
 *     The background script runs the model; this file only shows the answer.
 *     URLs are stripped of query strings and token-like strings are masked anyway.
 *
 * No conversation is stored. Closing an explanation forgets it.
 *
 * Public API:
 *   init({ styleTarget, mobile, send(msg)->Promise, toast(s), copy(s) })
 *   explainPanel({ type, text, stack, src:{url,line,col} }, codePromise, onClose) -> element
 *   offline(entry)              - the local explanation (used by tests)
 *   redact(text)                - the masking applied before showing/sending
 */
"use strict";

(function () {
  if (modules.MDT_AI) return;

  /* ── Privacy: what we never show or send ───────────────────────── */
  function redactUrl(u) {
    return String(u).replace(/([?#])[^\s"'`)\]]*/g, function (m, c) { return c === "?" ? "?…" : ""; });
  }
  function redact(text) {
    var s = String(text == null ? "" : text);
    s = s.replace(/\b(?:https?|wss?):\/\/[^\s"'`<>()\]]+/g, redactUrl);
    s = s.replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{6,}/g, "[jwt]");
    s = s.replace(/\b(Bearer|Basic|Token)\s+[A-Za-z0-9._~+\/=-]{12,}/gi, "$1 [secret]");
    s = s.replace(/\b(?:sk|pk|rk|ghp|gho|xox[abpr]|AIza)[-_A-Za-z0-9]{16,}/g, "[key]");
    s = s.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[email]");
    s = s.replace(/\b[a-f0-9]{32,}\b/gi, "[hex]");
    s = s.replace(/\b[A-Za-z0-9+\/_-]{40,}={0,2}/g, function (m) { return /[0-9]/.test(m) && /[A-Za-z]/.test(m) ? "[token]" : m; });
    return s;
  }
  function clip(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n) + "\n… (" + (s.length - n) + " more characters not included)" : s; }

  /* ── Local explanations (offline) ─────────────────────────────── */
  /* Each rule: re (tested on "message\nstack", or only the message when
     textOnly), title, why, fix[], mdn. $1, $2 … are the regex groups. */
  var MDN = "https://developer.mozilla.org/en-US/docs/";
  var RULES = [
    { re: /(?:TypeError: )?(?:can't access property "([^"]+)",? )?([\w$.\[\]"']+) is (undefined|null)\b|Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))?/,
      title: "Reading a property of undefined / null",
      why: "The code reads a property from a value that is missing at that moment. Typical causes: data that has not arrived yet (fetch, async), a querySelector that found nothing, a typo in the property name, or an optional field.",
      fix: ["Check the value on the line in the stack trace: log it right before the failing line.",
            "Use optional chaining and a default: `obj?.prop ?? fallback`",
            "If it comes from the DOM, make sure the element exists (run the script after DOMContentLoaded, or check the selector).",
            "If it comes from the network, wait for the response (`await`) before using it."],
      mdn: "Web/JavaScript/Reference/Errors/Unexpected_type" },
    { re: /([\w$.\[\]"'()]+) is not a function/,
      title: "“$1” is not a function",
      why: "Something is called with () but its value is not a function: a misspelled method name, a library that did not load, a variable that was overwritten, or a method that exists only on another type (e.g. map on an object instead of an array).",
      fix: ["Log `typeof $1` right before the call.",
            "Check the spelling and the version of the library that provides it.",
            "If it should be an array, convert it: `Array.from(x)` or `Object.values(x)`.",
            "Make sure the script that defines it is loaded before this one."],
      mdn: "Web/JavaScript/Reference/Errors/Not_a_function" },
    { re: /([\w$]+) is not defined/,
      title: "“$1” is not defined",
      why: "The variable or function name does not exist in this scope: a typo, a missing import, a script loaded too late, or a global that only exists on some pages.",
      fix: ["Check the spelling (names are case-sensitive).",
            "If it comes from a library, check that its <script> tag loads before this code (Network panel).",
            "In modules, import it explicitly; module code does not see page globals by name unless they are on window.",
            "For optional globals use: `typeof $1 !== \"undefined\"`."],
      mdn: "Web/JavaScript/Reference/Errors/Not_defined" },
    { re: /can't access lexical declaration [`'"]?([\w$]+)|Cannot access '([\w$]+)' before initialization/,
      title: "Variable used before it is initialised",
      why: "A let/const/class is used above the line where it is declared (the “temporal dead zone”), often because of circular imports or code order.",
      fix: ["Move the declaration above the first use.", "Break the circular import between the two modules.", "Turn it into a function that is called later."],
      mdn: "Web/JavaScript/Reference/Errors/Cant_access_lexical_declaration_before_init" },
    { re: /JSON\.parse|in JSON at position|is not valid JSON|unexpected (?:character|end of data) at line \d+ column \d+ of the JSON/,
      title: "Invalid JSON",
      why: "JSON.parse (or response.json()) received something that is not JSON: very often an HTML error page (404/500, login page), an empty body, or a string with single quotes or a trailing comma.",
      fix: ["Open the request in the Network panel and look at the Response tab.",
            "Check the status code before parsing: `if (!res.ok) …`",
            "Log the raw text first: `const t = await res.text();` and parse it inside try/catch."],
      mdn: "Web/JavaScript/Reference/Errors/JSON_bad_parse" },
    { re: /Cross-Origin Request Blocked|CORS|Access-Control-Allow-Origin|blocked by CORS policy/i,
      title: "Request blocked by CORS",
      why: "The page asked another origin for data and that server did not allow it. CORS is enforced by the browser to protect users; it cannot be fixed from the page itself.",
      fix: ["Fix it on the server: send Access-Control-Allow-Origin with your origin (and Allow-Headers / Allow-Methods for preflight requests).",
            "With cookies you also need `Access-Control-Allow-Credentials: true` and an explicit origin (not *).",
            "Or call the API from your own backend / a same-origin proxy.",
            "Check the OPTIONS (preflight) request in the Network panel."],
      mdn: "Web/HTTP/CORS/Errors" },
    { re: /Content[- ]Security[- ]Policy|violates the following|CSP/i,
      title: "Blocked by the Content Security Policy",
      why: "The page's CSP header does not allow this script, style, image, frame or inline code. The policy is there on purpose to stop injected code.",
      fix: ["Move inline <script>/onclick code to a file served from an allowed origin.",
            "If the resource is legitimate, add its origin to the right directive (script-src, style-src, img-src, connect-src…).",
            "For inline code that must stay, use a nonce or a hash rather than 'unsafe-inline'.",
            "See Debugger ▸ CSP in MobiDevTools for the full list of violations."],
      mdn: "Web/HTTP/CSP" },
    { re: /NetworkError when attempting to fetch|Failed to fetch|NS_ERROR_NET|net::ERR_|Load failed/i,
      title: "The request did not get an answer",
      why: "The browser could not complete the request: server down or unreachable, no connection, wrong URL, blocked by CORS/CSP/an ad blocker, mixed content (http from an https page), or a certificate problem.",
      fix: ["Find the request in the Network panel: a status of 0 or (failed) confirms it never reached a response.",
            "Open the URL in a new tab to see if the server answers.",
            "Check the console for a CORS or CSP message right next to this one.",
            "Handle the failure in code: `try { await fetch(…) } catch (e) { … }`"],
      mdn: "Web/API/Window/fetch" },
    { re: /Mixed Content|mixed (?:active|display) content|Blocked loading mixed/i,
      title: "Mixed content (http on an https page)",
      why: "An https page tried to load something over plain http. Browsers block active content (scripts, iframes, fetch) because it could be modified on the way.",
      fix: ["Change the URL to https:// (or a same-origin path).", "Add `Content-Security-Policy: upgrade-insecure-requests` if every resource exists over https."],
      mdn: "Web/Security/Mixed_content" },
    { re: /too much recursion|Maximum call stack size exceeded/,
      title: "Infinite recursion",
      why: "A function keeps calling itself (directly or through others) without stopping, until the stack is full. Typical: a missing base case, a setter that sets itself, or an event handler that triggers the same event.",
      fix: ["Look at the repeating frames in the stack trace to find the loop.", "Add a stop condition or a guard flag.", "In getters/setters, store the value in a different (private) field."],
      mdn: "Web/JavaScript/Reference/Errors/Too_much_recursion" },
    { re: /Uncaught \(in promise\)|unhandled promise rejection|Unhandled Rejection/i,
      title: "A promise failed and nobody handled it",
      why: "An async operation was rejected and there is no .catch() or try/catch around the await. The real error is the value shown after the message.",
      fix: ["Add `try { await … } catch (e) { … }` around the await, or `.catch()` at the end of the chain.",
            "Read the rejected value: it is often a fetch/JSON error explained above.",
            "For a global safety net: `window.addEventListener(\"unhandledrejection\", …)`."],
      mdn: "Web/API/Window/unhandledrejection_event" },
    { re: /is not iterable/,
      title: "Value is not iterable",
      why: "for…of, spread [...x] or destructuring was used on something that is not an array/iterable (an object, undefined, null or a number).",
      fix: ["Check the value first: `Array.isArray(x)`.", "For objects use `Object.keys/values/entries(x)`.", "Provide a default: `for (const v of x ?? [])`"],
      mdn: "Web/JavaScript/Reference/Errors/is_not_iterable" },
    { re: /invalid assignment to const|Assignment to constant variable/,
      title: "Assignment to a const",
      why: "A variable declared with const was assigned again.", fix: ["Use `let` if the value must change.", "If it is an object, change its properties instead of the whole variable."],
      mdn: "Web/JavaScript/Reference/Errors/Invalid_const_assignment" },
    { re: /SyntaxError|Unexpected token|missing [)}\]] after|expected expression|unterminated string|illegal character/i,
      title: "Syntax error — the script could not be parsed",
      why: "The JavaScript engine could not read the code, so none of that file ran. Typical: a missing bracket/quote, code that needs a newer syntax, a module file loaded without type=\"module\", or an HTML page served instead of a .js file.",
      fix: ["Open the file at the line in the message (Sources panel, use { } to pretty-print).",
            "If the file starts with <!DOCTYPE or <html>, the server returned a page instead of the script (check the URL in Network).",
            "import/export need `<script type=\"module\">`."],
      mdn: "Web/JavaScript/Reference/Errors" },
    { re: /\b(?:404|Not Found)\b/, textOnly: true,
      title: "Resource not found (404)",
      why: "The server has nothing at that URL: a wrong path, a file that was not deployed, a case-sensitive file name, or a relative path resolved from the wrong folder.",
      fix: ["Copy the URL from the Network panel and check it in a new tab.", "Check relative paths (./ vs /) and upper/lower case.", "Make sure the build actually produced and deployed the file."],
      mdn: "Web/HTTP/Status/404" },
    { re: /\b5\d\d\b|Internal Server Error|Bad Gateway|Service Unavailable/, textOnly: true,
      title: "Server error (5xx)",
      why: "The server failed while handling the request. The problem is on the server side (code, database, proxy), not in the page.",
      fix: ["Look at the response body in the Network panel: it often contains the real error.", "Check the server logs at that time.", "Retry with a backoff for temporary errors (502/503/504)."],
      mdn: "Web/HTTP/Status#server_error_responses" },
    { re: /^Script error\.?$/m,
      title: "“Script error.” (details hidden)",
      why: "An error happened in a script from another origin, so the browser hides the details for privacy.",
      fix: ["Add `crossorigin=\"anonymous\"` to that <script> tag and serve it with Access-Control-Allow-Origin, then the full message appears."],
      mdn: "Web/API/Window/error_event" },
    { re: /NotAllowedError|play\(\) (?:failed|request)|user gesture|user activation/i,
      title: "Needs a user gesture",
      why: "The browser allows things like autoplay with sound, fullscreen, clipboard or popups only right after the user taps or clicks.",
      fix: ["Start it from a click/tap handler.", "For video autoplay, start muted: `video.muted = true`.", "Handle the rejected promise: `video.play().catch(…)`"],
      mdn: "Web/Media/Autoplay_guide" },
    { re: /QuotaExceededError|quota (?:has been )?exceeded/i,
      title: "Storage quota exceeded",
      why: "localStorage/IndexedDB/cache is full for this site (localStorage is about 5 MB).",
      fix: ["Remove old entries (Application panel).", "Store large data in IndexedDB instead of localStorage.", "Wrap setItem in try/catch."],
      mdn: "Web/API/Storage_API/Storage_quotas_and_eviction_criteria" },
    { re: /ResizeObserver loop/,
      title: "ResizeObserver loop",
      why: "A ResizeObserver callback changed the size it observes, so it would be called again in the same frame. Usually harmless.",
      fix: ["Defer the size change: `requestAnimationFrame(() => …)`", "Avoid setting the observed element's size inside its own callback."],
      mdn: "Web/API/ResizeObserver" },
    { re: /AbortError|The operation was aborted|aborted a request/i,
      title: "Request aborted",
      why: "The operation was cancelled on purpose (AbortController, navigation, a newer request replacing an older one). Often expected.",
      fix: ["Ignore it in catch when `e.name === \"AbortError\"`.", "If not expected, check who calls `controller.abort()`."],
      mdn: "Web/API/AbortController" },
    { re: /MIME type|nosniff|was blocked because of a disallowed MIME/i,
      title: "Wrong Content-Type (MIME type)",
      why: "The server sent the file with a type that does not match its use (e.g. text/html for a script or stylesheet). With X-Content-Type-Options: nosniff the browser refuses it.",
      fix: ["Serve .js as text/javascript and .css as text/css.", "Very often the URL is wrong and the server returned an HTML 404 page."],
      mdn: "Web/HTTP/Basics_of_HTTP/MIME_types" },
    { re: /SameSite|cookie .* (?:rejected|blocked)|Partitioned|third-party cookie/i,
      title: "Cookie rejected or limited",
      why: "The browser refused or partitioned a cookie because of its attributes (SameSite, Secure, domain) or third-party cookie rules.",
      fix: ["For cross-site use: `SameSite=None; Secure`.", "Check the Domain and Path attributes.", "Look at the cookie in the Application panel."],
      mdn: "Web/HTTP/Cookies" },
    { re: /[Ss]ource ?map/, textOnly: true,
      title: "Source map not loaded",
      why: "A .map file referenced by a script or stylesheet could not be loaded. It only affects debugging, not the page.",
      fix: ["Deploy the .map files, or remove the `//# sourceMappingURL` comment in production."],
      mdn: "Tools/Debugger/How_to/Use_a_source_map" },
    { re: /deprecated/i, textOnly: true,
      title: "Deprecated feature",
      why: "The page uses an API or attribute that still works but is being removed from browsers.",
      fix: ["Search the feature name on MDN for the modern replacement.", "Update the library that uses it."],
      mdn: "Web/API" }
  ];

  function offline(entry) {
    var text = String((entry && entry.text) || "");
    var all = text + "\n" + String((entry && entry.stack) || "");
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], m = r.re.exec(r.textOnly ? text : all);
      if (!m) continue;
      var sub = function (s) {
        return s.replace(/\$(\d)/g, function (x, d) { var v = m[+d]; if (!v) for (var k = 1; k < m.length; k++) if (m[k]) { v = m[k]; break; } return v || "it"; });
      };
      return { id: i, title: sub(r.title), why: sub(r.why), fix: r.fix.map(sub), mdn: MDN + r.mdn };
    }
    var warn = entry && entry.type === "warn";
    return {
      id: -1, generic: true,
      title: warn ? "How to read this warning" : "How to read this error",
      why: warn ? "A warning means the page still works, but something is wrong or will stop working in the future."
                : "The first line is the message; the lines below (the stack trace) show the chain of calls, with the line that failed on top.",
      fix: ["Tap the file:line link on the right to open the exact line in Sources.",
            "Put a breakpoint there (tap the line number) and reload to inspect the values.",
            "Search the exact message on MDN or the web."],
      mdn: MDN + "Web/JavaScript/Reference/Errors"
    };
  }


  /* ── Local analysis (offline, instant): pinpoint the culprit in the code ── */
  /* Code around an error comes as lines "   11  code" / ">> 12  code". */
  function parseCode(code) {
    var out = [];
    String(code || "").split("\n").forEach(function (l) {
      var m = /^(>>|  )\s*(\d+)  ?(.*)$/.exec(l);
      if (m) out.push({ n: +m[2], hit: m[1] === ">>", t: m[3] });
    });
    return out;
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  var KW = /^(if|for|while|switch|return|typeof|new|await|function|catch|this)$/;

  function pinpoint(e) {
    e = e || {};
    var text = String(e.text || ""), lines = parseCode(e.code);
    var hit = null; lines.forEach(function (l) { if (l.hit) hit = l; });
    var r = { lines: lines.length };
    var m;
    if ((m = /can't access property "([^"]+)",? ([\w$.\[\]"'?]+) is (undefined|null)/.exec(text)) ||
        (m = /Cannot read propert(?:y|ies) of (undefined|null) \(reading '([^']+)'\)/.exec(text))) {
      var prop = m[0][0] === "c" ? m[1] : m[2];
      var obj = m[0][0] === "c" ? m[2] : null;
      var val = m[0][0] === "c" ? m[3] : m[1];
      if (!obj && hit) {
        var re = new RegExp("([\\w$]+(?:(?:\\?\\.|\\.)[\\w$]+|\\[[^\\]]+\\])*)\\s*(?:\\?\\.|\\.)\\s*" + esc(prop) + "\\b");
        var mm = re.exec(hit.t); if (mm) obj = mm[1];
      }
      if (obj) {
        r.kind = "nullish"; r.name = obj; r.prop = prop; r.value = val; r.line = hit ? hit.n : null;
        var base = obj.split(/\?\.|\.|\[/)[0];
        if (!KW.test(base)) {
          var as = new RegExp("(?:\\b(?:const|let|var)\\s+" + esc(base) + "\\b\\s*=|(?:^|[^\\w$.])" + esc(base) + "\\s*=(?!=))");
          for (var i = lines.length - 1; i >= 0; i--) {
            if (hit && lines[i].n > hit.n) continue;
            if (as.test(lines[i].t)) { r.assign = { n: lines[i].n, t: lines[i].t.trim() }; break; }
          }
        }
        r.say = "`" + obj + "` is " + val + (r.line ? " on line " + r.line : "") + ", so `." + prop + "` cannot be read." +
          (r.assign ? " It gets its value on line " + r.assign.n + ": `" + r.assign.t.slice(0, 120) + "` — that value was " + val + " at run time." : "");
        r.fix = "`" + obj + "?." + prop + "`" + (/^(map|filter|forEach|reduce|find|some|every|length|join|slice)$/.test(prop) ? " or `(" + obj + " ?? [])." + prop + "`" : "") +
          ", or make sure `" + base + "` is set before this line runs.";
        return r;
      }
    }
    if ((m = /([\w$]+(?:\(\.\.\.\)|\.[\w$]+)*) is not a (?:function|constructor)/.exec(text))) {
      r.kind = "notfn"; r.name = m[1]; r.line = hit ? hit.n : null;
      var last = m[1].split(".").pop();
      var near = { forEach: "Is it an array? A NodeList/HTMLCollection needs `Array.from(...)` first.", map: "`map` exists only on arrays: convert with `Array.from(...)` or `Object.values(...)`.",
                   json: "Did you mean `.json()` on a fetch Response (and await it)?", then: "This is not a Promise: is a function call or `await` missing?" };
      r.say = "`" + m[1] + "` exists but is not a function" + (r.line ? " (line " + r.line + ")" : "") + ". " + (near[last] || "Check its type with `typeof " + m[1] + "` right before the call: it may be a value, undefined, or the wrong import.");
      r.fix = "Log `typeof " + m[1] + "` before the call, or check the spelling/import.";
      return r;
    }
    if ((m = /([\w$]+) is not defined/.exec(text))) {
      r.kind = "undef"; r.name = m[1]; r.line = hit ? hit.n : null;
      var guess = "";
      lines.forEach(function (l) { (l.t.match(/[A-Za-z_$][\w$]{2,}/g) || []).forEach(function (w) { if (!guess && w !== m[1] && w.toLowerCase() === m[1].toLowerCase()) guess = w; }); });
      r.say = "No variable or function called `" + m[1] + "` exists in this scope" + (r.line ? " (line " + r.line + ")" : "") + "." + (guess ? " Did you mean `" + guess + "`? (same name, different capitals)" : " It may be a typo, a missing import, or a script that loads too late.");
      r.fix = guess ? "Rename to `" + guess + "`." : "Declare/import it, or load the script that defines it first.";
      return r;
    }
    return null;
  }

  /* ── Tiny, safe markdown → DOM (no innerHTML anywhere) ────────── */
  function inline(parent, text) {
    var re = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]\n]+\]\((https?:\/\/[^)\s]+)\))/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var t = m[0];
      if (t[0] === "`") { var c = document.createElement("code"); c.textContent = t.slice(1, -1); parent.appendChild(c); }
      else if (t[0] === "*") { var b = document.createElement("b"); b.textContent = t.slice(2, -2); parent.appendChild(b); }
      else { var a = document.createElement("a"); a.href = m[2]; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = t.slice(1, t.indexOf("]")); parent.appendChild(a); }
      last = m.index + t.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }
  function renderMarkdown(md, host) {
    var out = document.createElement("div"); out.className = "mdt-ai-md";
    var lines = String(md || "").replace(/\r/g, "").split("\n"), i = 0, list = null, para = null;
    while (i < lines.length) {
      var l = lines[i];
      var fence = /^\s*```\s*([\w+-]*)\s*$/.exec(l);
      if (fence) {
        para = null; list = null;
        var code = []; i++;
        while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++]);
        i++;
        var box = document.createElement("div"); box.className = "mdt-ai-code";
        var pre = document.createElement("pre"); pre.textContent = code.join("\n");
        var cp = document.createElement("button"); cp.className = "mdt-ai-cp"; cp.textContent = "Copy";
        cp.addEventListener("click", async function () {
          if (!await host?.copy?.(pre.textContent)) return;
          cp.textContent = "Copied";
          setTimeout(() => { cp.textContent = "Copy"; }, 1200);
        });
        if (fence[1]) { var lg = document.createElement("span"); lg.className = "mdt-ai-lang"; lg.textContent = fence[1]; box.appendChild(lg); }
        box.appendChild(cp); box.appendChild(pre); out.appendChild(box);
        continue;
      }
      if (!l.trim()) { para = null; list = null; i++; continue; }
      var h = /^\s*#{1,6}\s+(.*)$/.exec(l);
      if (h) { para = null; list = null; var hh = document.createElement("div"); hh.className = "mdt-ai-h"; inline(hh, h[1].replace(/\*\*/g, "")); out.appendChild(hh); i++; continue; }
      var li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(l);
      if (li) {
        para = null;
        if (!list) { list = document.createElement(/^\s*\d/.test(l) ? "ol" : "ul"); out.appendChild(list); }
        var item = document.createElement("li"); inline(item, li[1]); list.appendChild(item); i++; continue;
      }
      list = null;
      if (!para) { para = document.createElement("p"); out.appendChild(para); }
      else para.appendChild(document.createElement("br"));
      inline(para, l.trim()); i++;
    }
    return out;
  }

  /* ── Styles ──────────────────────────────────────────────────── */
  function icon() {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(namespace, "path");
    path.setAttribute("d", "M9.5 3c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5C6.6 9.9 8.9 7.6 9.5 3zM18.5 13.5c.3 2.6 1.4 3.7 4 4-2.6.3-3.7 1.4-4 4-.3-2.6-1.4-3.7-4-4 2.6-.3 3.7-1.4 4-4z");
    svg.appendChild(path);
    return svg;
  }
  function css(mobile) {
    return `
  .mdt-ai-ask { display:inline-flex; align-items:center; justify-content:center; vertical-align:middle; background:transparent; border:0; padding:0; cursor:pointer; border-radius:999px;
    width:${mobile ? "32px" : "18px"}; height:${mobile ? "32px" : "18px"}; margin:${mobile ? "-9px -4px -9px 1px" : "-3px 0 -3px 5px"}; -webkit-tap-highlight-color:transparent; }
  .mdt-ai-ask svg { display:block; width:${mobile ? "17px" : "14px"}; height:${mobile ? "17px" : "14px"}; fill:var(--grn, #6fdcc2); transition:transform .15s, filter .15s; }
  .mdt-ai-ask:hover svg, .mdt-ai-open .mdt-ai-ask svg { transform:scale(1.18); filter:brightness(1.25) drop-shadow(0 0 3px rgba(111,220,194,.75)); }
  .mdt-ai-open .mdt-ai-ask { background:rgba(78,201,176,.13); }
  .mdt-ai-spark svg { animation:mdt-ai-spark .65s ease-out; }
  @keyframes mdt-ai-spark { 0% { transform:scale(1) rotate(0); } 45% { transform:scale(1.55) rotate(18deg); filter:brightness(1.7) drop-shadow(0 0 7px rgba(111,220,194,1)); } 100% { transform:scale(1.18) rotate(0); } }

  .mdt-ai-x { position:relative; overflow:hidden; margin:6px 0 4px; max-width:760px; box-sizing:border-box; white-space:normal; cursor:auto; user-select:text; -webkit-user-select:text;
    border-left:2px solid var(--grn); padding:${mobile ? "8px 8px 8px 11px" : "5px 8px 6px 10px"}; background:rgba(78,201,176,.055); border-radius:0 6px 6px 0;
    color:var(--wht); font:${mobile ? "13px" : "12px"}/1.5 var(--ui); }
  /* the little magic: a glint across the panel, the text appears line by line. Only on opening. */
  .mdt-ai-x.anim { animation:mdt-ai-x-in .18s ease-out; }
  .mdt-ai-x.anim::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(105deg,transparent 35%,rgba(159,236,216,.20) 50%,transparent 65%); transform:translateX(-100%); animation:mdt-ai-glint .75s ease-out .05s; }
  .mdt-ai-x.anim .bd > * { animation:mdt-ai-line .3s ease-out both; }
  .mdt-ai-x.anim .bd > *:nth-child(2) { animation-delay:.08s; } .mdt-ai-x.anim .bd > *:nth-child(3) { animation-delay:.16s; }
  .mdt-ai-x.anim .bd > *:nth-child(4) { animation-delay:.24s; } .mdt-ai-x.anim .bd > *:nth-child(5) { animation-delay:.32s; } .mdt-ai-x.anim .bd > *:nth-child(n+6) { animation-delay:.4s; }
  @keyframes mdt-ai-x-in { from { opacity:0; transform:translateY(-3px); } to { opacity:1; transform:none; } }
  @keyframes mdt-ai-glint { to { transform:translateX(100%); } }
  @keyframes mdt-ai-line { from { opacity:0; transform:translateY(3px); } to { opacity:1; transform:none; } }
  @media (prefers-reduced-motion: reduce) {
    .mdt-ai-spark svg, .mdt-ai-x.anim, .mdt-ai-x.anim .bd > * { animation:none !important; }
    .mdt-ai-x.anim::after { display:none; }
  }
  .mdt-ai-x .hd { display:flex; align-items:center; gap:7px; min-height:${mobile ? "30px" : "20px"}; }
  .mdt-ai-x .hd .sp { width:14px; height:14px; flex:0 0 auto; fill:var(--grn, #6fdcc2); }
  .mdt-ai-x .hd .t { font-weight:600; color:var(--grn, #6fdcc2); }
  .mdt-ai-x .hd .tag { flex:1 1 auto; min-width:0; font-size:10.5px; color:var(--dim); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .mdt-ai-x .hd .x { flex:0 0 auto; background:transparent; border:0; color:var(--dim); cursor:pointer; border-radius:999px; font:${mobile ? "16px" : "13px"}/1 var(--ui); min-width:${mobile ? "36px" : "22px"}; height:${mobile ? "36px" : "20px"}; }
  .mdt-ai-x .hd .x:hover { color:var(--wht); background:rgba(var(--glow-ink-rgb, 255,255,255),.08); }
  .mdt-ai-x .ttl { font-weight:600; margin:3px 0 2px; }
  .mdt-ai-x p { margin:3px 0; }
  .mdt-ai-x ul, .mdt-ai-x ol { margin:3px 0; padding-left:18px; } .mdt-ai-x li { margin:2px 0; }
  .mdt-ai-x a { color:var(--acc, #8fb6ff); text-decoration:none; } .mdt-ai-x a:hover { text-decoration:underline; }
  .mdt-ai-x code { font-family:var(--mono); font-size:.92em; background:rgba(var(--glow-accent-rgb, 86,156,214),.14); color:var(--info, #c9ecf3); border-radius:4px; padding:0 4px; word-break:break-word; }
  .mdt-ai-x .pin { margin:3px 0 5px; padding:4px 8px; background:rgba(var(--glow-ink-rgb, 255,255,255),.04); border-radius:5px; }
  .mdt-ai-x .muted { color:var(--dim); font-size:11px; }
  .mdt-ai-x .err { color:var(--red); }
  .mdt-ai-x .deep { margin-top:6px; padding-top:5px; border-top:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.07); }
  .mdt-ai-x .row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:4px; }
  .mdt-ai-x .lnk { background:transparent; border:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.45); color:var(--info, #9fd2ec); border-radius:999px; padding:${mobile ? "7px 13px" : "2px 10px"}; font:inherit; font-size:11.5px; cursor:pointer; }
  .mdt-ai-x .lnk:hover { background:rgba(var(--glow-accent-rgb, 86,156,214),.12); } .mdt-ai-x .lnk[disabled] { opacity:.55; cursor:default; }
  .mdt-ai-x details { margin-top:3px; } .mdt-ai-x summary { cursor:pointer; color:var(--dim); font-size:11px; padding:${mobile ? "6px 0" : "1px 0"}; }
  .mdt-ai-x details pre { font-family:var(--mono); font-size:11px; white-space:pre-wrap; word-break:break-word; max-height:170px; overflow:auto; background:var(--bg); border-radius:5px; padding:6px 8px; margin:3px 0 0; color:var(--dim); }
  .mdt-ai-x .q { margin:6px 0 2px; color:var(--info, #9fd2ec); font-weight:600; white-space:pre-wrap; word-break:break-word; }
  .mdt-ai-x .mdt-ai-h { font-weight:700; margin:6px 0 2px; }
  .mdt-ai-x .mdt-ai-code { position:relative; background:var(--glow-inset, #121316); border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.08); border-radius:6px; margin:5px 0; }
  .mdt-ai-x .mdt-ai-code pre { margin:0; padding:${mobile ? "26px 10px 10px" : "20px 9px 7px"}; overflow:auto; font-family:var(--mono); font-size:11.5px; white-space:pre; }
  .mdt-ai-x .mdt-ai-lang { position:absolute; left:8px; top:3px; font-size:10px; color:var(--dim); }
  .mdt-ai-x .mdt-ai-cp { position:absolute; right:4px; top:2px; background:rgba(var(--glow-ink-rgb, 255,255,255),.08); border:0; color:var(--wht); border-radius:999px; font:11px var(--ui); padding:${mobile ? "5px 10px" : "1px 8px"}; cursor:pointer; }
  .mdt-ai-x .ask { display:flex; gap:6px; align-items:center; margin-top:5px; }
  .mdt-ai-x .ask input { flex:1; min-width:0; background:var(--bg); color:var(--wht); border:1px solid var(--bdr); border-radius:999px; padding:${mobile ? "8px 12px" : "3px 10px"}; font:inherit; font-size:${mobile ? "16px" : "12px"}; outline:none; }
  .mdt-ai-x .ask input:focus { border-color:var(--acc); }
  `;
  }

  /* ── The explanation, in the console ─────────────────────────── */
  var H = null;          // host hooks
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function init(opts) {
    H = opts || {};
    if (H.styleTarget) installStyle(H.styleTarget, css(!!H.mobile));
    return api;
  }
  function openSettings() { if (H.send) H.send({ action: "aiOpenSettings" }).catch(function () {}); }
  function aiStatus() {
    if (!H.send) return Promise.resolve({ configured: false });
    return H.send({ action: "aiStatus" }).then(function (s) { return s || { configured: false }; }, function () { return { configured: false }; });
  }

  function payload(e, code, pin) {
    var warn = e.type === "warn", text = redact(e.text || ""), stack = redact(e.stack || "");
    var where = e.src ? redactUrl(e.src.url) + ":" + e.src.line + (e.src.col ? ":" + e.src.col : "") : "";
    var parts = ["Explain this browser " + (warn ? "console warning" : "console error") + " and how to fix it.", "", "Message:", clip(text, 3000)];
    if (stack) parts.push("", "Stack trace:", clip(stack, 2500));
    if (where) parts.push("", "Location: " + where);
    if (code) parts.push("", "Code around that line (the line marked with >>):", "```", clip(redact(code), 3500), "```");
    if (pin) parts.push("", "MobiDevTools analysis (trust it): " + pin.say.replace(/`/g, ""), "Suggested fix: " + pin.fix.replace(/`/g, ""));
    parts.push("", "Page: " + redactUrl(location.origin + location.pathname), "Browser: " + navigator.userAgent);
    return parts.join("\n");
  }

  /* The on-device model, optional: only offered where it can run. */
  function deepSection(deep, ctx, st) {
    deep.textContent = "";
    if (!st || st.supported === false) return;
    if (!st.configured) {
      var r0 = el("div", "row");
      r0.appendChild(el("span", "muted", "Want an answer about your actual code? It runs on this computer, nothing is sent."));
      var on = el("button", "lnk", "Turn on on-device AI"); on.addEventListener("click", openSettings); r0.appendChild(on);
      deep.appendChild(r0);
      return;
    }
    var row = el("div", "row");
    var b = el("button", "lnk", "Ask on-device AI"); b.addEventListener("click", function () { ask(deep, ctx, null); });
    row.appendChild(b);
    row.appendChild(el("span", "muted", (st.model || "On-device AI") + " · on this computer"));
    deep.appendChild(row);
    var det = el("details"); det.appendChild(el("summary", "", "What the model reads"));
    var pre = el("pre"); det.appendChild(pre);
    det.addEventListener("toggle", function () { if (det.open) pre.textContent = ctx.text(); });
    deep.appendChild(det);
  }

  function ask(deep, ctx, question) {
    if (ctx.busy) return;
    if (!ctx.msgs.length) { deep.textContent = ""; ctx.msgs.push({ role: "user", content: ctx.text() }); }
    else { ctx.msgs.push({ role: "user", content: question }); deep.appendChild(el("div", "q", question)); }
    if (ctx.askBox) { ctx.askBox.remove(); }
    var wait = el("div", "muted", "Thinking on this computer…"); deep.appendChild(wait);
    var tick = setInterval(function () {
      if (!wait.isConnected) { clearInterval(tick); return; }
      aiStatus().then(function (st) {
        var pg = st && st.progress;
        wait.textContent = pg ? (pg.phase === "download" ? "Downloading the model, first time only… " : "Loading the model… ") + (pg.pct != null ? pg.pct + "%" : "")
                              : "Thinking on this computer…";
      });
    }, 1200);
    ctx.busy = true;
    function done() { clearInterval(tick); wait.remove(); ctx.busy = false; if (ctx.msgs.length) showAskBox(deep, ctx); }
    H.send({ action: "aiAsk", messages: ctx.msgs.slice(-12) }).then(function (r) {
      if (!r || !r.ok) {
        ctx.msgs.pop(); done();
        deep.insertBefore(el("p", "err", (r && r.error) || "No answer."), ctx.askBox && ctx.askBox.parentNode ? ctx.askBox : null);
        if (!ctx.msgs.length) { var again = el("button", "lnk", "Try again"); again.addEventListener("click", function () { ask(deep, ctx, null); }); deep.appendChild(again); }
        return;
      }
      ctx.msgs.push({ role: "assistant", content: r.text });
      deep.appendChild(renderMarkdown(r.text, H));
      var f = el("div", "row");
      var cp = el("button", "lnk", "Copy answer"); cp.addEventListener("click", function () { void H.copy?.(r.text); });
      f.appendChild(cp);
      f.appendChild(el("span", "muted", (r.model || "") + " · AI can be wrong: check before you use it."));
      deep.appendChild(f);
      done();
    }, function (err) {
      ctx.msgs.pop(); done();
      deep.appendChild(el("p", "err", "Request failed: " + ((err && err.message) || err)));
    });
  }
  function showAskBox(deep, ctx) {
    if (!ctx.askBox) {
      var box = el("div", "ask"), inp = el("input"); inp.type = "text"; inp.placeholder = "Ask a follow-up question…";
      var go = el("button", "lnk", "Ask");
      var send = function () { var q = inp.value.trim(); if (!q) return; inp.value = ""; ask(deep, ctx, q); };
      go.addEventListener("click", send);
      inp.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); send(); } });
      box.appendChild(inp); box.appendChild(go); ctx.askBox = box;
    }
    deep.appendChild(ctx.askBox);
  }

  function explainPanel(e, codeP, onClose) {
    e = e || {};
    var p = el("div", "mdt-ai-x"); p.setAttribute("role", "region"); p.setAttribute("aria-label", "Error explanation");
    /* inside the panel, clicks and double-clicks belong to the panel, not to the console row */
    ["click", "dblclick"].forEach(function (t) { p.addEventListener(t, function (ev) { ev.stopPropagation(); }); });
    var hd = el("div", "hd");
    var symbol = icon(); symbol.setAttribute("class", "sp"); hd.appendChild(symbol);
    hd.appendChild(el("span", "t", "Explanation"));
    hd.appendChild(el("span", "tag", "works offline · nothing sent"));
    var x = el("button", "x", "✕"); x.title = "Close"; x.setAttribute("aria-label", "Close explanation");
    x.addEventListener("click", function () { if (onClose) onClose(); });
    hd.appendChild(x); p.appendChild(hd);
    var bd = el("div", "bd"); p.appendChild(bd);
    p.classList.add("anim"); setTimeout(function () { p.classList.remove("anim"); }, 1300);
    var loading = el("div", "muted", "Reading the code…"); bd.appendChild(loading);
    Promise.resolve(codeP).catch(function () { return ""; }).then(function (code) {
      loading.remove();
      var entry = { type: e.type, text: e.text, stack: e.stack, src: e.src, code: code };
      var pin = pinpoint(entry);
      if (pin) {
        var c = el("div", "pin");
        var p1 = el("p"); inline(p1, pin.say); c.appendChild(p1);
        var p2 = el("p"); inline(p2, "**Fix:** " + pin.fix); c.appendChild(p2);
        bd.appendChild(c);
      }
      var info = offline(entry);
      bd.appendChild(el("div", "ttl", info.title));
      bd.appendChild(el("p", "", info.why));
      var ul = el("ul"); info.fix.forEach(function (f) { var li = el("li"); inline(li, f); ul.appendChild(li); }); bd.appendChild(ul);
      if (info.mdn) { var a = el("a", "", "Read more on MDN ↗"); a.href = info.mdn; a.target = "_blank"; a.rel = "noopener noreferrer"; var pa = el("p"); pa.appendChild(a); bd.appendChild(pa); }
      var deep = el("div", "deep"); bd.appendChild(deep);
      var ctx = { msgs: [], busy: false, askBox: null, text: function () { return payload(e, code, pin); } };
      aiStatus().then(function (st) {
        deepSection(deep, ctx, st);
        if (!deep.childNodes.length) deep.remove();
      });
    });
    return p;
  }

  var api = {
    init: init, icon: icon, explainPanel: explainPanel,
    offline: offline, redact: redact, renderMarkdown: renderMarkdown, pinpoint: pinpoint, RULES_COUNT: RULES.length
  };
  modules.MDT_AI = api;
})();

/**
 * MobiDevTools v4 — Object inspector
 *
 * Chrome-style rendering of JavaScript values coming from the inspected page:
 * inline previews (`{a: 1, b: {…}}`, `(3) [1, 2, 3]`, `Map(2) {…}`), lazily
 * expandable property trees, getters evaluated on demand `(...)`, DOM nodes that
 * highlight on hover and open in the Elements panel on click, console format
 * specifiers (%s %d %i %f %o %O %c) and console.table rendering.
 *
 * Values are usually "waived" page objects (XPCNativeWrapper.unwrap), so page-
 * defined properties are visible. Every access is wrapped in try/catch: page
 * objects can be proxies, revoked, or have throwing getters.
 *
 * Public API — modules.MDT_INSPECTOR:
 *   configure({ onNodeClick(node), onNodeHover(node|null), onStoreGlobal(value), onCopy(text) })
 *   render(value, opts)      → HTMLElement   opts: { top, expanded, name }
 *   summary(value, depth)    → string        plain-text preview (search, export, dedupe)
 *   formatArgs(args)         → HTMLElement[] honours %s %d %i %f %o %O %c
 *   table(data, columns)     → HTMLElement   console.table()
 *   typeOf(value)            → string        "array" | "node" | "error" | …
 *
 * DOM is built with createElement/textContent only — never innerHTML.
 */
"use strict";

(function () {
  if (modules.MDT_INSPECTOR) return;

  const CFG = { onNodeClick: null, onNodeHover: null, onStoreGlobal: null, onCopy: null };
  const MAX_PROPS = 200;          // per expansion page
  const ARRAY_CHUNK = 100;        // Chrome groups big arrays in [0 … 99]
  const PREVIEW_PROPS = 5;
  const PREVIEW_STR = 100;

  /* ── tiny DOM helpers ─────────────────────────────────────────── */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = String(text);
    return e;
  }
  const S = (cls, text) => el("span", cls, text);

  /* ── safe reflection ──────────────────────────────────────────── */
  function safe(fn, dflt) { try { return fn(); } catch (e) { return dflt; } }
  function xray(v) { try { return (v); } catch (e) { return v; } }
  function waive(v) { try { return (v); } catch (e) { return v; } }
  function tagOf(v) { return safe(() => Object.prototype.toString.call(v).slice(8, -1), "Object"); }
  function ctorName(v) {
    return safe(() => {
      const p = Object.getPrototypeOf(v);
      if (!p) return "";
      const c = Object.getOwnPropertyDescriptor(p, "constructor");
      const n = c && c.value && c.value.name;
      return typeof n === "string" ? n : "";
    }, "");
  }
  function isNode(v) { return safe(() => typeof v.nodeType === "number" && typeof v.nodeName === "string" && "ownerDocument" in v, false); }
  function isWindow(v) { return safe(() => v != null && v.window === v && "document" in v, false); }

  function typeOf(v) {
    if (v === null) return "null";
    const t = typeof v;
    if (t !== "object" && t !== "function") return t;
    if (t === "function") return safe(() => /^class[\s{]/.test(Function.prototype.toString.call(v)), false) ? "class" : "function";
    if (isWindow(v)) return "window";
    if (isNode(v)) return "node";
    const tag = tagOf(v);
    switch (tag) {
      case "Array": return "array";
      case "Error": return "error";
      case "Date": return "date";
      case "RegExp": return "regexp";
      case "Map": return "map";
      case "Set": return "set";
      case "WeakMap": return "weakmap";
      case "WeakSet": return "weakset";
      case "Promise": return "promise";
      case "ArrayBuffer": return "arraybuffer";
      case "NodeList": case "HTMLCollection": return "nodelist";
    }
    if (/^(Int|Uint|Float|BigInt|BigUint)\d+(Clamped)?Array$/.test(tag)) return "typedarray";
    if (safe(() => v instanceof Error, false) || /Error$/.test(ctorName(v)) && safe(() => typeof v.stack === "string", false)) return "error";
    return "object";
  }

  function fnSignature(f) {
    const src = safe(() => Function.prototype.toString.call(f), "function ()");
    const name = safe(() => f.name, "") || "anonymous";
    if (/\[native code\]/.test(src)) return { kw: "ƒ ", text: name + "()" };
    if (/^class[\s{]/.test(src)) return { kw: "class ", text: name };
    const m = /^(?:async\s+)?(?:function\s*\*?\s*[\w$]*\s*)?\(([^)]*)\)/.exec(src) || /^(?:async\s+)?([\w$]+)\s*=>/.exec(src);
    const isAsync = /^async\b/.test(src);
    return { kw: (isAsync ? "async ƒ " : "ƒ "), text: name + "(" + (m ? m[1].replace(/\s+/g, " ").trim() : "") + ")" };
  }

  function nodeLabel(n) {
    return safe(() => {
      const x = xray(n);
      if (x.nodeType === 1) {
        let s = x.localName || x.nodeName.toLowerCase();
        if (x.id) s += "#" + x.id;
        const c = typeof x.className === "string" ? x.className.trim() : (x.getAttribute && x.getAttribute("class")) || "";
        if (c) s += "." + c.split(/\s+/).slice(0, 3).join(".");
        return s;
      }
      if (x.nodeType === 3) return "#text \"" + trunc(x.data.trim(), 40) + "\"";
      if (x.nodeType === 8) return "<!--" + trunc(x.data, 40) + "-->";
      if (x.nodeType === 9) return "#document";
      if (x.nodeType === 11) return "#document-fragment";
      return x.nodeName;
    }, "Node");
  }

  function trunc(s, n) { s = String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function quote(s) { return "\"" + String(s).replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\n") + "\""; }
  function isIndex(k) { return /^(0|[1-9]\d*)$/.test(k); }
  function keyLabel(k) { return typeof k === "symbol" ? safe(() => k.toString(), "Symbol()") : (/^[A-Za-z_$][\w$]*$/.test(k) || isIndex(k) ? k : quote(k)); }

  /* ── plain-text summary (search / dedupe / export) ─────────────── */
  function summary(v, depth) {
    depth = depth || 0;
    const t = typeOf(v);
    switch (t) {
      case "undefined": return "undefined";
      case "null": return "null";
      case "string": return depth ? quote(trunc(v, PREVIEW_STR)) : v;
      case "number": case "boolean": return String(v);
      case "bigint": return String(v) + "n";
      case "symbol": return safe(() => v.toString(), "Symbol()");
      case "function": case "class": { const s = fnSignature(v); return s.kw + s.text; }
      case "node": return "<" + nodeLabel(v) + ">";
      case "window": return "Window";
      case "error": return safe(() => v.stack ? (String(v.name || "Error") + ": " + v.message + "\n" + v.stack) : String(v), "Error");
      case "date": return safe(() => Date.prototype.toISOString.call(v), "Invalid Date");
      case "regexp": return safe(() => RegExp.prototype.toString.call(v), "/(?:)/");
      case "array": case "typedarray": case "nodelist": {
        const len = safe(() => v.length, 0);
        if (depth > 1) return (t === "array" ? "" : ctorName(v)) + "Array(" + len + ")";
        const items = [];
        for (let i = 0; i < Math.min(len, 10); i++) items.push(summary(safe(() => v[i]), depth + 1));
        return (len > 1 || t !== "array" ? "(" + len + ") " : "") + "[" + items.join(", ") + (len > 10 ? ", …" : "") + "]";
      }
      case "map": case "set": return ctorName(v) + "(" + safe(() => v.size, 0) + ")";
      default: {
        if (depth > 1) return "{…}";
        const keys = safe(() => Object.keys(v), []).slice(0, PREVIEW_PROPS);
        const name = ctorName(v);
        const body = keys.map((k) => keyLabel(k) + ": " + summary(safe(() => v[k]), depth + 1)).join(", ");
        return (name && name !== "Object" ? name + " " : "") + "{" + body + (safe(() => Object.keys(v).length, 0) > PREVIEW_PROPS ? ", …" : "") + "}";
      }
    }
  }

  /* ── inline (collapsed) preview, coloured ──────────────────────── */
  function primitive(v, top) {
    const t = typeOf(v);
    switch (t) {
      case "undefined": return S("mdt-i-undef", "undefined");
      case "null": return S("mdt-i-null", "null");
      case "string": return top ? S("mdt-i-strtop", v) : S("mdt-i-str", quote(trunc(v, 2000)));
      case "number": return S("mdt-i-num", String(v));
      case "bigint": return S("mdt-i-num", String(v) + "n");
      case "boolean": return S("mdt-i-bool", String(v));
      case "symbol": return S("mdt-i-sym", safe(() => v.toString(), "Symbol()"));
    }
    return null;
  }

  function previewInto(box, v, depth) {
    const p = primitive(v, false);
    if (p) { if (depth > 0 && typeof v === "string") p.textContent = quote(trunc(v, PREVIEW_STR)); box.appendChild(p); return; }
    const t = typeOf(v);
    if (t === "function" || t === "class") {
      const s = fnSignature(v);
      if (depth > 0) { box.appendChild(S("mdt-i-fn", "ƒ")); return; }
      box.appendChild(S("mdt-i-fnkw", s.kw)); box.appendChild(S("mdt-i-fn", s.text)); return;
    }
    if (t === "node") { box.appendChild(nodeChip(v)); return; }
    if (t === "window") { box.appendChild(S("mdt-i-cls", "Window")); return; }
    if (t === "error") {
      const name = safe(() => String(v.name || "Error"), "Error"), m = safe(() => String(v.message), "");
      box.appendChild(S("mdt-i-err", depth ? name : name + (m ? ": " + m : ""))); return;
    }
    if (t === "date") { box.appendChild(S("mdt-i-date", safe(() => Date.prototype.toString.call(v), "Invalid Date"))); return; }
    if (t === "regexp") { box.appendChild(S("mdt-i-re", safe(() => RegExp.prototype.toString.call(v), "/(?:)/"))); return; }
    if (t === "promise") { box.appendChild(S("mdt-i-cls", "Promise")); if (!depth) box.appendChild(S("mdt-i-dim", " {…}")); return; }
    if (t === "array" || t === "typedarray" || t === "nodelist") {
      const len = safe(() => v.length, 0);
      const name = t === "array" ? "Array" : ctorName(v) || tagOf(v);
      if (depth > 0) { box.appendChild(S("mdt-i-cls", name + "(" + len + ")")); return; }
      if (t !== "array") box.appendChild(S("mdt-i-cls", name + " "));
      if (len > 1 || t !== "array") box.appendChild(S("mdt-i-dim", "(" + len + ") "));
      box.appendChild(S("mdt-i-punc", "["));
      const n = Math.min(len, 20);
      for (let i = 0; i < n; i++) {
        if (i) box.appendChild(S("mdt-i-punc", ", "));
        previewInto(box, safe(() => v[i]), depth + 1);
      }
      if (len > n) box.appendChild(S("mdt-i-punc", ", …"));
      box.appendChild(S("mdt-i-punc", "]"));
      return;
    }
    if (t === "map" || t === "set") {
      const name = ctorName(v) || tagOf(v), size = safe(() => v.size, 0);
      box.appendChild(S("mdt-i-cls", name + "(" + size + ")"));
      if (depth > 0) return;
      box.appendChild(S("mdt-i-punc", " {"));
      let i = 0;
      iterate(v, t === "map" ? "entries" : "values", (item) => {
        if (i >= PREVIEW_PROPS) return false;
        if (i) box.appendChild(S("mdt-i-punc", ", "));
        if (t === "map") { previewInto(box, item[0], 1); box.appendChild(S("mdt-i-punc", " => ")); previewInto(box, item[1], 1); }
        else previewInto(box, item, 1);
        i++; return true;
      });
      if (size > PREVIEW_PROPS) box.appendChild(S("mdt-i-punc", ", …"));
      box.appendChild(S("mdt-i-punc", "}"));
      return;
    }
    // generic object
    const name = ctorName(v);
    if (depth > 0) { box.appendChild(S("mdt-i-cls", name && name !== "Object" ? name : "{…}")); return; }
    if (name && name !== "Object") box.appendChild(S("mdt-i-cls", name + " "));
    box.appendChild(S("mdt-i-punc", "{"));
    const keys = safe(() => Object.keys(v), []);
    keys.slice(0, PREVIEW_PROPS).forEach((k, i) => {
      if (i) box.appendChild(S("mdt-i-punc", ", "));
      box.appendChild(S("mdt-i-key", keyLabel(k)));
      box.appendChild(S("mdt-i-punc", ": "));
      const d = safe(() => Object.getOwnPropertyDescriptor(v, k));
      if (d && d.get && !("value" in d)) box.appendChild(S("mdt-i-dim", "(...)"));
      else previewInto(box, safe(() => v[k]), depth + 1);
    });
    if (keys.length > PREVIEW_PROPS) box.appendChild(S("mdt-i-punc", ", …"));
    box.appendChild(S("mdt-i-punc", "}"));
  }

  function iterate(v, method, fn) {
    try {
      const it = v[method]();
      for (let n = 0; n < 5000; n++) {
        const r = it.next();
        if (r.done) break;
        if (fn(r.value) === false) break;
      }
    } catch (e) {}
  }

  /* ── DOM node chip ─────────────────────────────────────────────── */
  function nodeChip(n) {
    const chip = S("mdt-i-node");
    const x = xray(n);
    const nt = safe(() => x.nodeType, 0);
    if (nt === 1) {
      chip.appendChild(S("mdt-i-tag", "<" + safe(() => x.localName, "el")));
      const id = safe(() => x.id, "");
      if (id) { chip.appendChild(S("mdt-i-attr", " id")); chip.appendChild(S("mdt-i-punc", "=")); chip.appendChild(S("mdt-i-aval", quote(id))); }
      const cls = safe(() => x.getAttribute("class"), "");
      if (cls) { chip.appendChild(S("mdt-i-attr", " class")); chip.appendChild(S("mdt-i-punc", "=")); chip.appendChild(S("mdt-i-aval", quote(trunc(cls, 60)))); }
      chip.appendChild(S("mdt-i-tag", ">"));
    } else chip.appendChild(S("mdt-i-tag", nodeLabel(n)));
    chip.title = "Click: reveal in Elements";
    chip.addEventListener("mouseenter", () => CFG.onNodeHover && CFG.onNodeHover(x));
    chip.addEventListener("mouseleave", () => CFG.onNodeHover && CFG.onNodeHover(null));
    chip.addEventListener("click", (e) => { e.stopPropagation(); if (CFG.onNodeHover) CFG.onNodeHover(null); if (CFG.onNodeClick) CFG.onNodeClick(x); });
    return chip;
  }

  /* ── expandable tree ───────────────────────────────────────────── */
  function isExpandable(v) {
    const t = typeOf(v);
    return t !== "undefined" && t !== "null" && t !== "string" && t !== "number" && t !== "boolean" && t !== "bigint" && t !== "symbol";
  }

  /**
   * render(value, opts) → element
   *   opts.top      top-level console argument (strings unquoted)
   *   opts.expanded start expanded (console.dir)
   *   opts.name     property name (used for nested rows)
   */
  function render(v, opts) {
    opts = opts || {};
    const p = primitive(v, !!opts.top);
    if (p && opts.name === undefined) return p;
    const t = typeOf(v);
    if (t === "node" && opts.name === undefined && !opts.expanded) return nodeChip(v);

    const wrap = el("div", "mdt-i-tree");
    const head = el("div", "mdt-i-head");
    const arrow = S("mdt-i-arrow", isExpandable(v) ? "▶" : "");
    head.appendChild(arrow);
    if (opts.name !== undefined) {
      head.appendChild(S(opts.dimName ? "mdt-i-key dim" : "mdt-i-key", opts.name));
      head.appendChild(S("mdt-i-punc", ": "));
    }
    const prev = S("mdt-i-prev");
    if (p) prev.appendChild(primitive(v, false)); else previewInto(prev, v, 0);
    head.appendChild(prev);
    wrap.appendChild(head);
    if (!isExpandable(v)) { arrow.classList.add("leaf"); return wrap; }

    const kids = el("div", "mdt-i-kids");
    let built = false;
    function toggle(force) {
      const open = force !== undefined ? force : !wrap.classList.contains("open");
      wrap.classList.toggle("open", open);
      if (open && !built) { built = true; buildChildren(kids, v); }
    }
    head.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
    head.addEventListener("contextmenu", (e) => { e.preventDefault(); e.stopPropagation(); valueMenu(v, e.clientX, e.clientY); });
    longPress(head, (x, y) => valueMenu(v, x, y));
    wrap.appendChild(kids);
    if (opts.expanded) toggle(true);
    return wrap;
  }

  function propRow(container, name, getValue, dim) {
    let v, threw = null;
    try { v = getValue(); } catch (e) { threw = e; }
    if (threw) {
      const r = el("div", "mdt-i-tree");
      const h = el("div", "mdt-i-head");
      h.appendChild(S("mdt-i-arrow leaf", ""));
      h.appendChild(S("mdt-i-key" + (dim ? " dim" : ""), name)); h.appendChild(S("mdt-i-punc", ": "));
      h.appendChild(S("mdt-i-err", "[Exception: " + safe(() => String(threw.message || threw), "error") + "]"));
      r.appendChild(h); container.appendChild(r); return;
    }
    container.appendChild(render(v, { name, dimName: dim }));
  }

  function getterRow(container, name, obj, getter, dim) {
    const r = el("div", "mdt-i-tree");
    const h = el("div", "mdt-i-head");
    h.appendChild(S("mdt-i-arrow leaf", ""));
    h.appendChild(S("mdt-i-key" + (dim ? " dim" : ""), name)); h.appendChild(S("mdt-i-punc", ": "));
    const btn = S("mdt-i-getter", "(...)");
    btn.title = "Invoke property getter";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const holder = el("div");
      propRow(holder, name, () => getter.call(obj), dim);
      r.replaceWith(holder.firstChild);
    });
    h.appendChild(btn);
    r.appendChild(h); container.appendChild(r);
  }

  function moreButton(container, label, onClick) {
    const b = el("div", "mdt-i-more", label);
    b.addEventListener("click", (e) => { e.stopPropagation(); b.remove(); onClick(); });
    container.appendChild(b);
  }

  function ownKeys(v) {
    let names = safe(() => Object.getOwnPropertyNames(v), []);
    const syms = safe(() => Object.getOwnPropertySymbols(v), []);
    return names.concat(syms);
  }

  function buildChildren(container, v) {
    const t = typeOf(v);
    if (t === "error") {
      const stack = safe(() => String(v.stack || ""), "");
      if (stack) container.appendChild(el("pre", "mdt-i-stack", stack));
    }
    if (t === "node" && safe(() => xray(v).nodeType === 1, false)) {
      // Elements: show children nodes first (like Chrome's console.log(el) tree)
      const x = xray(v);
      const ch = safe(() => Array.from(x.childNodes).filter((c) => c.nodeType === 1 || (c.nodeType === 3 && c.data.trim())), []);
      ch.slice(0, MAX_PROPS).forEach((c) => container.appendChild(render(waive(c), { expanded: false, name: undefined })));
    }
    if (t === "map" || t === "set") {
      const entries = el("div", "mdt-i-tree");
      const h = el("div", "mdt-i-head"); h.appendChild(S("mdt-i-arrow", "▶")); h.appendChild(S("mdt-i-key dim", "[[Entries]]"));
      entries.appendChild(h);
      const k = el("div", "mdt-i-kids"); entries.appendChild(k);
      let built = false;
      h.addEventListener("click", (e) => {
        e.stopPropagation(); entries.classList.toggle("open");
        if (built) return; built = true;
        let i = 0;
        iterate(v, t === "map" ? "entries" : "values", (item) => {
          if (i >= MAX_PROPS) { k.appendChild(el("div", "mdt-i-more", "…")); return false; }
          if (t === "map") {
            const row = el("div", "mdt-i-tree");
            const rh = el("div", "mdt-i-head"); rh.appendChild(S("mdt-i-arrow leaf", ""));
            rh.appendChild(S("mdt-i-key", String(i))); rh.appendChild(S("mdt-i-punc", ": "));
            previewInto(rh, item[0], 1); rh.appendChild(S("mdt-i-punc", " → ")); rh.appendChild(render(item[1], {}));
            row.appendChild(rh); k.appendChild(row);
          } else k.appendChild(render(item, { name: String(i) }));
          i++; return true;
        });
      });
      container.appendChild(entries);
    }

    const keys = ownKeys(v);
    if (t === "array" || t === "typedarray" || t === "nodelist") {
      const len = safe(() => v.length, 0);
      const idx = keys.filter((k) => typeof k === "string" && isIndex(k));
      const rest = keys.filter((k) => !(typeof k === "string" && isIndex(k)));
      if (len > ARRAY_CHUNK) {
        for (let s = 0; s < len; s += ARRAY_CHUNK) {
          const e = Math.min(len, s + ARRAY_CHUNK) - 1;
          const grp = el("div", "mdt-i-tree");
          const gh = el("div", "mdt-i-head"); gh.appendChild(S("mdt-i-arrow", "▶")); gh.appendChild(S("mdt-i-key dim", "[" + s + " … " + e + "]"));
          grp.appendChild(gh);
          const gk = el("div", "mdt-i-kids"); grp.appendChild(gk);
          let b = false;
          gh.addEventListener("click", (ev) => {
            ev.stopPropagation(); grp.classList.toggle("open");
            if (b) return; b = true;
            for (let i = s; i <= e; i++) propRow(gk, String(i), () => v[i]);
          });
          container.appendChild(grp);
        }
      } else idx.forEach((k) => propRow(container, k, () => v[k]));
      rest.forEach((k) => addKey(container, v, k));
    } else {
      let shown = 0;
      const page = (from) => {
        for (let i = from; i < keys.length; i++) {
          if (shown >= from + MAX_PROPS) { moreButton(container, "… " + (keys.length - i) + " more", () => page(i)); return; }
          addKey(container, v, keys[i]); shown++;
        }
      };
      page(0);
    }

    // [[Prototype]]
    const proto = safe(() => Object.getPrototypeOf(v), null);
    if (proto) {
      const row = el("div", "mdt-i-tree");
      const h = el("div", "mdt-i-head"); h.appendChild(S("mdt-i-arrow", "▶"));
      h.appendChild(S("mdt-i-key dim", "[[Prototype]]")); h.appendChild(S("mdt-i-punc", ": "));
      h.appendChild(S("mdt-i-cls", ctorName(proto) ? ctorName(proto) : "Object"));
      row.appendChild(h);
      const k = el("div", "mdt-i-kids"); row.appendChild(k);
      let b = false;
      h.addEventListener("click", (e) => {
        e.stopPropagation(); row.classList.toggle("open");
        if (b) return; b = true;
        // On a prototype, show accessors evaluated against the original object
        ownKeys(proto).forEach((key) => {
          if (key === "constructor") { propRow(k, "constructor", () => proto.constructor, true); return; }
          addKey(k, proto, key, v);
        });
        const pp = safe(() => Object.getPrototypeOf(proto), null);
        if (pp) k.appendChild(render(pp, { name: "[[Prototype]]", dimName: true }));
      });
      container.appendChild(row);
    }
  }

  function addKey(container, obj, key, receiver) {
    const name = keyLabel(key);
    const d = safe(() => Object.getOwnPropertyDescriptor(obj, key), null);
    const dim = d ? !d.enumerable : false;
    if (d && (d.get || d.set) && !("value" in d)) {
      if (d.get) getterRow(container, name, receiver || obj, d.get, dim);
      else propRow(container, name, () => undefined, dim);
      return;
    }
    propRow(container, name, () => (d ? d.value : obj[key]), dim);
  }

  /* ── context menu on values ────────────────────────────────────── */
  let menuEl = null;
  function closeMenu(e) {
    if (e && menuEl && e.composedPath && e.composedPath().indexOf(menuEl) >= 0) return;   // click on a menu item
    if (menuEl) { if (menuEl._off) menuEl._off(); menuEl.remove(); menuEl = null; }
  }
  function valueMenu(v, x, y) {
    closeMenu();
    const host = CFG.menuHost || document.documentElement;
    menuEl = el("div", "mdt-i-menu");
    const item = (label, fn) => { const i = el("div", "mdt-i-menuitem", label); i.addEventListener("click", (e) => { e.stopPropagation(); closeMenu(); fn(); }); menuEl.appendChild(i); };
    if (CFG.onStoreGlobal) item("Store as global variable", () => CFG.onStoreGlobal(v));
    item("Copy as JSON", () => copyText(toJSON(v)));
    item("Copy preview", () => copyText(summary(v, 0)));
    if (typeOf(v) === "node" && CFG.onNodeClick) item("Reveal in Elements panel", () => CFG.onNodeClick(xray(v)));
    menuEl.style.left = Math.min(x, (window.innerWidth || 400) - 220) + "px";
    menuEl.style.top = Math.min(y, (window.innerHeight || 400) - 140) + "px";
    host.appendChild(menuEl);
    // Clicks inside a shadow root bubble to it before the page: listen on both
    const off = () => { (CFG.menuHost || document).removeEventListener("click", closeMenu, true); document.removeEventListener("click", closeMenu, true); };
    setTimeout(() => {
      (CFG.menuHost || document).addEventListener("click", closeMenu, true);
      document.addEventListener("click", closeMenu, true);
    }, 0);
    menuEl._off = off;
  }
  function longPress(node, fn) {
    let t = null, sx = 0, sy = 0;
    node.addEventListener("touchstart", (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; t = setTimeout(() => { t = null; fn(sx, sy); }, 550); }, { passive: true });
    const cancel = () => { if (t) { clearTimeout(t); t = null; } };
    node.addEventListener("touchmove", (e) => { const p = e.touches[0]; if (Math.abs(p.clientX - sx) > 8 || Math.abs(p.clientY - sy) > 8) cancel(); }, { passive: true });
    node.addEventListener("touchend", cancel, { passive: true });
  }
  function copyText(s) { if (CFG.onCopy) CFG.onCopy(s); else safe(() => navigator.clipboard.writeText(s)); }
  function toJSON(v) {
    const seen = new WeakSet();
    try {
      return JSON.stringify(v, function (k, x) {
        if (typeof x === "function") return "[Function " + (x.name || "anonymous") + "]";
        if (typeof x === "bigint") return x.toString() + "n";
        if (x && typeof x === "object") {
          if (isNode(x)) return "<" + nodeLabel(x) + ">";
          if (seen.has(x)) return "[Circular]";
          seen.add(x);
        }
        return x;
      }, 2);
    } catch (e) { return summary(v, 0); }
  }

  /* ── console format specifiers ─────────────────────────────────── */
  function formatArgs(args) {
    const out = [];
    let rest = args;
    if (typeof args[0] === "string" && /%[sdifoOc%]/.test(args[0])) {
      const fmt = args[0]; let ai = 1; let style = "";
      let span = S("mdt-i-strtop"); let buf = "";
      const flush = () => { if (buf) { span.appendChild(document.createTextNode(buf)); buf = ""; } };
      const pushSpan = () => { flush(); if (span.childNodes.length) out.push(span); span = S("mdt-i-strtop"); if (style) applyStyle(span, style); };
      for (let i = 0; i < fmt.length; i++) {
        const c = fmt[i];
        if (c === "%" && i + 1 < fmt.length) {
          const f = fmt[i + 1];
          if (f === "%") { buf += "%"; i++; continue; }
          if ("sdifoOc".includes(f)) {
            i++;
            if (f === "c") { pushSpan(); style = String(args[ai++] || ""); applyStyle(span, style); continue; }
            if (ai >= args.length) { buf += "%" + f; continue; }
            const a = args[ai++];
            if (f === "s") buf += typeof a === "string" ? a : summary(a, 1);
            else if (f === "d" || f === "i") buf += safe(() => String(parseInt(a, 10)), "NaN");
            else if (f === "f") buf += safe(() => String(parseFloat(a)), "NaN");
            else { pushSpan(); out.push(render(a, { top: false, expanded: f === "O" && false })); }
            continue;
          }
        }
        buf += c;
      }
      pushSpan();
      rest = args.slice(ai);
    } else rest = args;
    rest.forEach((a) => out.push(render(a, { top: true })));
    return out;
  }
  const ALLOWED_CSS = /^(color|background|background-color|font-weight|font-style|font-size|font-family|text-decoration|padding|padding-[a-z]+|margin|margin-[a-z]+|border|border-radius|line-height|text-shadow|letter-spacing)$/;
  function applyStyle(span, css) {
    String(css).split(";").forEach((decl) => {
      const i = decl.indexOf(":"); if (i < 0) return;
      const k = decl.slice(0, i).trim().toLowerCase(), v = decl.slice(i + 1).trim();
      if (ALLOWED_CSS.test(k) && !/url\s*\(/i.test(v)) safe(() => span.style.setProperty(k, v));
    });
    span.style.display = "inline-block";
  }

  /* ── console.table ─────────────────────────────────────────────── */
  function table(data, columns) {
    const t = typeOf(data);
    if (t !== "array" && t !== "object" && t !== "map" && t !== "set") return render(data, { top: true });
    const rows = [];
    if (t === "map") iterate(data, "entries", (e) => { rows.push([e[0], e[1]]); return rows.length < 500; });
    else if (t === "set") { let i = 0; iterate(data, "values", (v) => { rows.push([i++, v]); return rows.length < 500; }); }
    else safe(() => Object.keys(data), []).slice(0, 500).forEach((k) => rows.push([k, safe(() => data[k])]));
    const cols = [];
    const add = (c) => { if (cols.indexOf(c) < 0 && cols.length < 25) cols.push(c); };
    let hasValue = false;
    rows.forEach(([, v]) => {
      if (v && typeof v === "object" && typeOf(v) !== "node") safe(() => Object.keys(v), []).forEach(add);
      else hasValue = true;
    });
    let useCols = Array.isArray(columns) && columns.length ? columns.map(String) : cols;
    const tbl = el("table", "mdt-i-table");
    const thead = el("tr");
    thead.appendChild(el("th", null, "(index)"));
    useCols.forEach((c) => thead.appendChild(el("th", null, c)));
    if (hasValue) thead.appendChild(el("th", null, "Value"));
    tbl.appendChild(thead);
    rows.forEach(([k, v]) => {
      const tr = el("tr");
      tr.appendChild(el("td", null, String(k)));
      const obj = v && typeof v === "object" && typeOf(v) !== "node";
      useCols.forEach((c) => {
        const td = el("td");
        if (obj && safe(() => Object.prototype.hasOwnProperty.call(v, c), false)) previewInto(td, safe(() => v[c]), 1);
        tr.appendChild(td);
      });
      if (hasValue) { const td = el("td"); if (!obj) previewInto(td, v, 1); tr.appendChild(td); }
      tbl.appendChild(tr);
    });
    const box = el("div", "mdt-i-tablewrap");
    box.appendChild(tbl);
    return box;
  }

  modules.MDT_INSPECTOR = {
    configure(o) { Object.assign(CFG, o || {}); },
    render, summary, formatArgs, table, typeOf, toJSON,
    nodeLabel, closeMenu
  };
})();

/**
 * MobiDevTools v4 — Plugin registry
 *
 * Every extra panel of MobiDevTools is a plugin — including the built-in
 * React and Vue tabs (plugins/react.js, plugins/vue.js). A plugin is a plain
 * object passed to MDT_PLUGINS.register(); the panel (contentScript.js)
 * creates a tab for it and calls mount() the first time the tab is opened.
 *
 *   MDT_PLUGINS.register({
 *     id:    "my-panel",                 // unique, /^[a-z][a-z0-9-]{1,31}$/
 *     title: "My Panel",                 // tab label
 *     icon:  ["M4 4h16v16H4z"],          // SVG path strings (see icons-data.js)
 *     order: 100,                        // tab position; built-ins use 10…90
 *     detect(api) { return true; },      // optional: show the tab only when true
 *                                        // (re-checked every few seconds until true)
 *     mount(container, api) {            // lazy: first time the tab is shown
 *       container.appendChild(api.ui.el("div", "", "Hello"));
 *       return {                         // all hooks are optional
 *         onShow() {}, onHide() {},
 *         onNavigate(url) {},
 *         onElementSelected(node) {},
 *         dispose() {}
 *       };
 *     }
 *   });
 *
 * See PLUGINS.md for the full `api` reference, page-level plugins and examples.
 */
"use strict";

(function () {
  if (modules.MDT_PLUGINS) return;

  const defs = [];
  const watchers = new Set();
  const ID_RE = /^[a-z][a-z0-9-]{1,31}$/;
  const RESERVED = ["elements", "console", "sources", "network", "perf", "storage", "ua", "guide", "settings"];

  function validate(def) {
    if (!def || typeof def !== "object") throw new TypeError("MobiDevTools plugin: definition must be an object");
    if (!ID_RE.test(def.id || "")) throw new TypeError("MobiDevTools plugin: invalid id “" + def.id + "” (use a-z, 0-9, dash; 2-32 chars)");
    if (RESERVED.indexOf(def.id) >= 0) throw new TypeError("MobiDevTools plugin: id “" + def.id + "” is reserved");
    if (typeof def.title !== "string" || !def.title.trim()) throw new TypeError("MobiDevTools plugin: title is required");
    if (typeof def.mount !== "function") throw new TypeError("MobiDevTools plugin: mount(container, api) is required");
  }

  modules.MDT_PLUGINS = {
    API_VERSION: 1,
    register(def) {
      validate(def);
      const existing = defs.findIndex((d) => d.id === def.id);
      const clean = {
        id: def.id,
        title: def.title.trim().slice(0, 24),
        icon: Array.isArray(def.icon) ? def.icon.slice(0, 12).map(String) : ["C12,12,8"],
        order: typeof def.order === "number" ? def.order : 100,
        mount: def.mount,
        source: def.source || "extension",
        detect: typeof def.detect === "function" ? def.detect : null,
        description: typeof def.description === "string" ? def.description : ""
      };
      if (existing >= 0) defs[existing] = clean; else defs.push(clean);
      defs.sort((a, b) => a.order - b.order);
      watchers.forEach((w) => { try { w(clean); } catch (e) {} });
      return clean.id;
    },
    list() { return defs.slice(); },
    get(id) { return defs.find((d) => d.id === id) || null; },
    onRegister(fn) { watchers.add(fn); return () => watchers.delete(fn); }
  };
})();

/**
 * MobiDevTools v4 — built-in plugin: Pharos (page audits)
 *
 * Lighthouse-style audits that run right inside the page, on the phone:
 * Performance, Accessibility, Best Practices and SEO, each scored 0–100,
 * with the failing elements listed (tap to highlight / reveal them).
 *
 * Differences from a lab tool, stated plainly in the UI:
 *  - Metrics are measured on THIS device during THIS page load (no CPU or
 *    network throttling). "Reload & analyze" gives a clean measurement.
 *  - Metric scores use Lighthouse's log-normal scoring curves with the
 *    published mobile/desktop thresholds; weights are Pharos' own (see
 *    METRIC_WEIGHTS) because Speed Index cannot be measured in a page and
 *    Total Blocking Time needs the Long Tasks API.
 *  - Opportunities and diagnostics are informative and do not change the
 *    Performance score (same rule as Lighthouse).
 *
 * Built only on the public plugin API (see PLUGINS.md).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M12 2l3 5h-6z", "M9 7h6l2 15H7z", "M10.5 12h3", "M10 16h4", "M4 4l3 2", "M20 4l-3 2"];
  const CATS = [
    { id: "performance", title: "Performance" },
    { id: "accessibility", title: "Accessibility" },
    { id: "best-practices", title: "Best Practices" },
    { id: "seo", title: "SEO" }
  ];

  /* ── scoring ───────────────────────────────────────────────────── */
  // Abramowitz–Stegun approximation of erf (max error 1.5e-7)
  function erf(x) {
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  // Same curve as Lighthouse: score 0.9 at p10, 0.5 at the median
  function logNormalScore(value, p10, median) {
    if (value == null || !isFinite(value)) return null;
    if (value <= 0) return 1;
    const INVERSE_ERFC_ONE_FIFTH = 0.9061938024368232;
    const xLog = Math.log(Math.max(Number.MIN_VALUE, value / median));
    const p10Log = -Math.log(Math.max(Number.MIN_VALUE, p10 / median));
    const z = xLog * INVERSE_ERFC_ONE_FIFTH / p10Log;
    const s = (1 - erf(z)) / 2;
    return Math.min(1, Math.max(0, Math.round(s * 100) / 100));
  }
  const CURVES = {
    mobile:  { fcp: [1800, 3000], lcp: [2500, 4000], tbt: [200, 600], cls: [0.1, 0.25], ttfb: [800, 1800], inp: [200, 500] },
    desktop: { fcp: [934, 1600],  lcp: [1200, 2400], tbt: [150, 350], cls: [0.1, 0.25], ttfb: [800, 1800], inp: [200, 500] }
  };
  const METRIC_WEIGHTS = { fcp: 15, lcp: 30, tbt: 25, cls: 25, ttfb: 5 };

  function catScore(audits) {
    let w = 0, s = 0;
    audits.forEach((a) => { if (a.weight > 0 && a.score != null) { w += a.weight; s += a.weight * a.score; } });
    return w ? Math.round(s / w * 100) : null;
  }
  const rating = (score) => score == null ? "na" : score >= 0.9 ? "pass" : score >= 0.5 ? "average" : "fail";

  /* ── generic helpers ───────────────────────────────────────────── */
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function fmtMs(v) { return v == null ? "—" : v >= 1000 ? (v / 1000).toFixed(1) + " s" : Math.round(v) + " ms"; }
  function fmtKB(b) { return b == null || b < 0 ? "—" : b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.round(b / 1024) + " KB"; }
  function hdr(list, name) { const h = (list || []).find((x) => x.name.toLowerCase() === name); return h ? h.value : ""; }
  function host(u) { try { return new URL(u).hostname; } catch (e) { return ""; } }
  function shortUrl(u) { try { const x = new URL(u); return (x.pathname.split("/").pop() || x.hostname) + (x.search ? x.search.slice(0, 30) : ""); } catch (e) { return String(u).slice(0, 60); } }

  function parseColor(c) {
    const m = /rgba?\(([^)]+)\)/.exec(c || "");
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function blend(top, bottom) {
    const a = top.a + bottom.a * (1 - top.a);
    if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 };
    return { r: (top.r * top.a + bottom.r * bottom.a * (1 - top.a)) / a, g: (top.g * top.a + bottom.g * bottom.a * (1 - top.a)) / a, b: (top.b * top.a + bottom.b * bottom.a * (1 - top.a)) / a, a };
  }
  function luminance(c) {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function contrast(a, b) { const l1 = luminance(a), l2 = luminance(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

  /* ── collect page facts once ───────────────────────────────────── */
  function collectMetrics() { return modules.vitals.read(); }

  function elementsOf(api) {
    const list = [];
    const all = document.getElementsByTagName("*");
    for (let i = 0; i < all.length && i < 30000; i++) {
      const n = all[i];
      if (n.matches(glowSurfaceSelector)) continue;
      list.push(n);
    }
    return list;
  }
  function visible(el) {
    try {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return false;
      const cs = getComputedStyle(el);
      return cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.01;
    } catch (e) { return false; }
  }
  function hiddenFromAT(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      if (n.getAttribute("aria-hidden") === "true" || n.hidden) return true;
    }
    return false;
  }
  function textOf(el, depth) {
    depth = depth || 0;
    if (depth > 20) return "";
    let s = "";
    el.childNodes.forEach((c) => {
      if (c.nodeType === 3) s += c.data;
      else if (c.nodeType === 1) {
        if (c.getAttribute("aria-hidden") === "true") return;
        const ln = c.localName;
        if (ln === "img" || (ln === "input" && c.type === "image")) s += " " + (c.getAttribute("alt") || "");
        else if (ln === "svg") s += " " + ((c.querySelector("title") || {}).textContent || c.getAttribute("aria-label") || "");
        else if (c.getAttribute("aria-label")) s += " " + c.getAttribute("aria-label");
        else s += " " + textOf(c, depth + 1);
      }
    });
    return s.replace(/\s+/g, " ").trim();
  }
  function accName(el) {
    const lb = el.getAttribute("aria-labelledby");
    if (lb) { const t = lb.split(/\s+/).map((id) => { const r = document.getElementById(id); return r ? r.textContent : ""; }).join(" ").trim(); if (t) return t; }
    const al = (el.getAttribute("aria-label") || "").trim(); if (al) return al;
    const ln = el.localName;
    if (ln === "input" || ln === "select" || ln === "textarea") {
      try { const labels = Array.from(el.labels || []); const t = labels.map((l) => l.textContent).join(" ").trim(); if (t) return t; } catch (e) {}
      if (ln === "input" && /^(submit|reset|button)$/.test(el.type)) return el.value || (el.type === "submit" ? "Submit" : el.type === "reset" ? "Reset" : "");
      if (ln === "input" && el.type === "image") return el.getAttribute("alt") || "";
    }
    if (ln === "img") return el.getAttribute("alt") || "";
    const t = textOf(el); if (t) return t;
    return (el.getAttribute("title") || "").trim();
  }

  /* ── the audits ────────────────────────────────────────────────── */
  /* Every audit: { id, cat, weight, title, failTitle, desc, run(ctx) → result }
     result: { score: 0..1 | null (not applicable), display?, items?: [{ node?, url?, text, value? }] } */
  const A = [];
  const add = (a) => A.push(a);
  const items = (arr, max) => arr.slice(0, max || 30);

  /* Performance — metrics */
  function metricAudit(key, title, unit, desc) {
    add({ id: "metric-" + key, cat: "performance", metric: key, weight: METRIC_WEIGHTS[key] || 0, title, desc,
      run(ctx) {
        const v = ctx.m[key];
        if (key === "tbt" && !ctx.m.longtasks) return { score: null, display: "n/a", note: "This browser does not expose Long Tasks. Available metrics are used for scoring." };
        if (v == null) return { score: null, display: "n/a" };
        const c = CURVES[ctx.mode][key];
        const its = [];
        if (key === "lcp" && ctx.m.lcpEl) its.push({ node: ctx.m.lcpEl, text: "Largest Contentful Paint element" });
        if (key === "cls") ctx.m.clsSources.slice(0, 10).forEach((n) => its.push({ node: n, text: "Shifted element" }));
        return { score: logNormalScore(v, c[0], c[1]), display: unit === "ms" ? fmtMs(v) : v.toFixed(3), numeric: v, items: its };
      } });
  }
  metricAudit("fcp", "First Contentful Paint", "ms", "Time until the first text or image is painted.");
  metricAudit("lcp", "Largest Contentful Paint", "ms", "Time until the largest text block or image in the viewport is painted.");
  metricAudit("tbt", "Observed Blocking Time", "ms", "Observed blocking time from First Contentful Paint to document load. Safari does not expose the Lighthouse interactive endpoint.");
  metricAudit("cls", "Cumulative Layout Shift", "", "How much visible content moves unexpectedly while the page loads (largest 5 s session window).");
  metricAudit("ttfb", "Time to First Byte", "ms", "Time until the first byte of the document arrives from the server.");
  add({ id: "metric-inp", cat: "performance", metric: "inp", weight: 0, title: "Interaction to Next Paint", desc: "Observed interaction latency based on the Event Timing entries Safari exposes. Interact with the page, then run the audit again.",
    run(ctx) { const v = ctx.m.inp; if (v == null) return { score: null, display: "No eligible interactions exposed" }; const c = CURVES[ctx.mode].inp; return { score: logNormalScore(v, c[0], c[1]), display: fmtMs(v), numeric: v }; } });

  /* Performance — opportunities & diagnostics (weight 0) */
  add({ id: "render-blocking", cat: "performance", weight: 0, group: "opportunity", title: "No render-blocking resources", failTitle: "Eliminate render-blocking resources",
    desc: "Scripts in <head> without async/defer and stylesheets block the first paint. Inline critical CSS, defer the rest, and load scripts with defer or async.",
    run(ctx) {
      const out = [];
      document.querySelectorAll("head script[src]").forEach((s) => { if (!s.async && !s.defer && s.type !== "module") out.push({ node: s, url: s.src, text: "script", value: ctx.sizeOf(s.src) }); });
      document.querySelectorAll('head link[rel~="stylesheet"]').forEach((l) => {
        const media = l.media || "all";
        let applies = true; try { applies = matchMedia(media).matches; } catch (e) {}
        if (!l.disabled && applies) out.push({ node: l, url: l.href, text: "stylesheet", value: ctx.sizeOf(l.href) });
      });
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " resource" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "total-byte-weight", cat: "performance", weight: 0, group: "diagnostic", title: "Avoids enormous network payloads", failTitle: "Avoid enormous network payloads",
    desc: "Large pages cost users money on mobile data and load slowly. Total transferred size of all requests of this page.",
    run(ctx) {
      const known = ctx.pageNet.filter(n => Number.isFinite(n.size) && n.size >= 0);
      if (!known.length) return { score: null, display: "Transfer sizes unavailable" };
      const partial = known.length !== ctx.pageNet.length;
      const total = known.reduce((sum, item) => sum + item.size, 0);
      const biggest = ctx.pageNet.filter((n) => n.size > 0).sort((a, b) => b.size - a.size).slice(0, 10).map((n) => ({ url: n.url, text: n.type, value: n.size }));
      return { score: partial ? null : logNormalScore(total, 2667 * 1024, 4000 * 1024), display: fmtKB(total) + (partial ? " observed (partial)" : ""), items: biggest };
    } });
  add({ id: "text-compression", cat: "performance", weight: 0, group: "opportunity", title: "Text resources are compressed", failTitle: "Enable text compression",
    desc: "Text resources (HTML, JS, CSS, JSON, SVG) should be served with gzip, brotli or zstd compression.",
    run(ctx) {
      const candidates = ctx.pageNet.filter(n => !n.fromCache && n.size > 1400 && n.status === 200 &&
        /^(doc|script|css|xhr|fetch)$/.test(n.type) && /(?:html|javascript|css|json|xml|svg|text)/.test(n.mime || ""));
      const known = candidates.filter(n => Array.isArray(n.resHeaders) && !n.thirdParty);
      if (!known.length) return { score: null, display: "Response encoding unavailable" };
      const out = known.filter(n => !hdr(n.resHeaders, "content-encoding"))
        .map(n => ({ url: n.url, text: n.mime, value: n.size }));
      return { score: out.length ? 0 : 1, display: out.length ? "≈ " + fmtKB(out.reduce((s, x) => s + x.value * 0.7, 0)) + " to save" : "", items: items(out) };
    } });
  add({ id: "cache-ttl", cat: "performance", weight: 0, group: "diagnostic", title: "Static assets use an efficient cache policy", failTitle: "Serve static assets with an efficient cache policy",
    desc: "A long cache lifetime (Cache-Control max-age of at least 7 days for versioned assets) speeds up repeat visits.",
    run(ctx) {
      const out = [];
      const candidates = ctx.pageNet.filter(n => /^(script|css|img|font|media)$/.test(n.type) && n.status === 200 &&
        Array.isArray(n.resHeaders) && !n.thirdParty);
      if (!candidates.length) return { score: null, display: "Cache headers unavailable" };
      candidates.forEach(n => {
        const cc = hdr(n.resHeaders, "cache-control").toLowerCase();
        const m = /max-age=(\d+)/.exec(cc);
        let ttl = m ? +m[1] : null;
        if (ttl == null) { const ex = Date.parse(hdr(n.resHeaders, "expires")); if (ex) ttl = Math.round((ex - Date.now()) / 1000); }
        if (/no-store|no-cache/.test(cc)) ttl = 0;
        if (ttl == null || ttl < 7 * 86400) out.push({ url: n.url, text: ttl == null ? "no cache policy" : ttl === 0 ? "not cacheable" : "cached " + (ttl < 3600 ? Math.round(ttl / 60) + " min" : ttl < 86400 ? Math.round(ttl / 3600) + " h" : Math.round(ttl / 86400) + " d"), value: n.size });
      });
      return { score: out.length ? (out.length < 3 ? 0.5 : 0) : 1, display: out.length ? out.length + " resource" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "modern-image-formats", cat: "performance", weight: 0, group: "opportunity", title: "Images use modern formats", failTitle: "Serve images in modern formats",
    desc: "WebP and AVIF usually compress 25–50% better than JPEG and PNG at the same quality.",
    run(ctx) {
      const out = ctx.pageNet.filter((n) => n.type === "img" && n.size > 50 * 1024 && /image\/(jpeg|png|gif|bmp)/.test(n.mime || "")).map((n) => ({ url: n.url, text: n.mime, value: n.size }));
      return { score: out.length ? 0 : 1, display: out.length ? "≈ " + fmtKB(out.reduce((s, x) => s + x.value * 0.35, 0)) + " to save" : "", items: items(out) };
    } });
  add({ id: "properly-sized-images", cat: "performance", weight: 0, group: "opportunity", title: "Images are properly sized", failTitle: "Properly size images",
    desc: "Images much larger than their displayed size (× device pixel ratio) waste bandwidth. Use srcset/sizes or resize them.",
    run(ctx) {
      const out = [];
      document.querySelectorAll("img").forEach((img) => {
        if (!img.complete || !img.naturalWidth || !visible(img)) return;
        const r = img.getBoundingClientRect();
        const need = r.width * r.height * Math.min(ctx.dpr, 2) * Math.min(ctx.dpr, 2);
        const have = img.naturalWidth * img.naturalHeight;
        if (need > 0 && have > need * 2.25 && have > 120000) {
          const size = ctx.sizeOf(img.currentSrc || img.src);
          out.push({ node: img, url: img.currentSrc || img.src, text: img.naturalWidth + "×" + img.naturalHeight + " shown at " + Math.round(r.width) + "×" + Math.round(r.height), value: size > 0 ? Math.round(size * (1 - need / have)) : null });
        }
      });
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " image" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "offscreen-images", cat: "performance", weight: 0, group: "opportunity", title: "Offscreen images are lazy-loaded", failTitle: "Defer offscreen images",
    desc: "Images far below the first screen should use loading=\"lazy\" so they do not compete with critical resources.",
    run(ctx) {
      const out = [];
      document.querySelectorAll("img").forEach((img) => {
        if (img.loading === "lazy" || !img.src) return;
        const top = img.getBoundingClientRect().top + scrollY;
        if (top > ctx.vh * 2 && (ctx.sizeOf(img.currentSrc || img.src) > 10 * 1024)) out.push({ node: img, url: img.currentSrc || img.src, text: "at " + Math.round(top) + " px", value: ctx.sizeOf(img.currentSrc || img.src) });
      });
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " image" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "lcp-lazy-loaded", cat: "performance", weight: 0, group: "diagnostic", title: "Largest Contentful Paint image is not lazy-loaded", failTitle: "Largest Contentful Paint image was lazy-loaded",
    desc: "The LCP image should load as early as possible: remove loading=\"lazy\" from it and consider fetchpriority=\"high\".",
    run(ctx) {
      const el = ctx.m.lcpEl;
      if (!el || el.localName !== "img") return { score: null };
      return { score: el.loading === "lazy" ? 0 : 1, items: [{ node: el, text: el.loading === "lazy" ? "loading=\"lazy\"" : "LCP image" }] };
    } });
  add({ id: "dom-size", cat: "performance", weight: 0, group: "diagnostic", title: "Avoids an excessive DOM size", failTitle: "Avoid an excessive DOM size",
    desc: "A large DOM increases memory use, style recalculation and layout cost. Lighthouse flags pages above ~1,400 elements.",
    run(ctx) {
      let maxDepth = 0, deepest = null, maxKids = 0, widest = null;
      ctx.all.forEach((el) => {
        if (el.childElementCount > maxKids) { maxKids = el.childElementCount; widest = el; }
      });
      ctx.all.slice(0, 5000).forEach((el) => { let d = 0; for (let n = el; n; n = n.parentElement) d++; if (d > maxDepth) { maxDepth = d; deepest = el; } });
      const n = ctx.all.length;
      return { score: logNormalScore(n, 818, 1400), display: n.toLocaleString("en") + " elements",
        items: [{ text: "Total elements", value: n, raw: true }, { node: deepest, text: "Maximum depth: " + maxDepth }, { node: widest, text: "Maximum children: " + maxKids }] };
    } });
  add({ id: "font-display", cat: "performance", weight: 0, group: "diagnostic", title: "Text stays visible while web fonts load", failTitle: "Ensure text remains visible during webfont load",
    desc: "Use font-display: swap (or optional) in @font-face so text is shown with a fallback font while the web font downloads.",
    run(ctx) {
      const out = []; let seen = 0;
      ctx.rules((r, sheet) => {
        if (r.type !== 5) return;
        seen++;
        const fd = (r.style.getPropertyValue("font-display") || "").trim();
        if (!fd || fd === "auto" || fd === "block") out.push({ url: sheet.href || location.href, text: (r.style.getPropertyValue("font-family") || "font") + (fd ? " (font-display: " + fd + ")" : " (no font-display)") });
      });
      if (!seen) return { score: null };
      return { score: out.length ? 0 : 1, display: out.length ? out.length + " font" + (out.length > 1 ? "s" : "") : "", items: items(out) };
    } });
  add({ id: "unused-css", cat: "performance", weight: 0, group: "opportunity", title: "No large amount of unused CSS", failTitle: "Reduce unused CSS",
    desc: "Rules whose selectors match nothing on this page (checked now, pseudo-classes ignored). Split CSS per page or remove dead rules. Content that appears later (menus, modals) can make rules look unused.",
    async run(ctx) {
      const per = new Map(); let n = 0;
      const DYN = /::?(hover|focus|focus-within|focus-visible|active|visited|link|any-link|target|checked|disabled|enabled|placeholder-shown|before|after|first-letter|first-line|selection|placeholder|marker|backdrop|-moz-[\w-]+|-webkit-[\w-]+|-ms-[\w-]+)(\([^)]*\))?/g;
      const list = [];
      ctx.rules((r, sheet) => { if (r.type === 1) list.push([r, sheet]); }, true);
      for (let i = 0; i < list.length; i++) {
        const [r, sheet] = list[i];
        if (i % 400 === 0) await tick();
        const key = sheet.href || "inline <style>";
        let st = per.get(key); if (!st) { st = { total: 0, unused: 0 }; per.set(key, st); }
        const len = (r.cssText || "").length; st.total += len;
        const sels = String(r.selectorText).split(",").map((s) => s.replace(DYN, "").trim() || "*");
        let used = false;
        for (const s of sels) { try { if (document.querySelector(s)) { used = true; break; } } catch (e) { used = true; break; } }
        if (!used) st.unused += len;
        n++;
      }
      const out = [];
      per.forEach((st, url) => { if (st.unused > 2048) out.push({ url, text: Math.round(st.unused / Math.max(1, st.total) * 100) + "% unused", value: st.unused }); });
      out.sort((a, b) => b.value - a.value);
      const waste = out.reduce((s, x) => s + x.value, 0);
      if (!n) return { score: null };
      return { score: waste > 20 * 1024 ? 0 : waste > 10 * 1024 ? 0.5 : 1, display: waste > 2048 ? "≈ " + fmtKB(waste) + " unused" : "", items: items(out) };
    } });
  add({ id: "unminified", cat: "performance", weight: 0, group: "opportunity", title: "JavaScript and CSS are minified", failTitle: "Minify JavaScript and CSS",
    desc: "Comments and whitespace in shipped JS/CSS cost bytes and parse time. Estimated from the files of this page.",
    async run(ctx) {
      const files = ctx.pageNet.filter((n) => (n.type === "script" || n.type === "css") && n.status === 200 && n.method === "GET").slice(0, 15);
      const out = [];
      for (const f of files) {
        let txt = "";
        try { const r = await modules.network.fetch(f.url, { cache: "force-cache", credentials: (function () { try { return new URL(f.url, location.href).origin === location.origin ? "include" : "omit"; } catch (e) { return "omit"; } })() }); txt = await r.text(); } catch (e) { continue; }
        if (txt.length > 1024 * 1024 || txt.length < 2048) continue;
        const comments = (txt.match(/\/\*[\s\S]*?\*\//g) || []).reduce((s, c) => s + c.length, 0) + (f.type === "script" ? (txt.match(/^\s*\/\/.*$/gm) || []).reduce((s, c) => s + c.length, 0) : 0);
        const indent = (txt.match(/^[ \t]+/gm) || []).reduce((s, c) => s + c.length, 0);
        const blank = (txt.match(/\n\s*\n/g) || []).length;
        const waste = comments + indent + blank;
        if (waste > 4096 && waste / txt.length > 0.1) out.push({ url: f.url, text: Math.round(waste / txt.length * 100) + "% removable", value: waste });
      }
      if (!files.length) return { score: null };
      return { score: out.length ? 0 : 1, display: out.length ? "≈ " + fmtKB(out.reduce((s, x) => s + x.value, 0)) + " to save" : "", items: items(out) };
    } });
  add({ id: "third-parties", cat: "performance", weight: 0, group: "diagnostic", title: "Third-party code", failTitle: "Reduce the impact of third-party code",
    desc: "Requests to other sites (analytics, ads, widgets, CDNs). Requests Firefox classifies as trackers are marked.",
    run(ctx) {
      const by = new Map();
      ctx.pageNet.forEach((n) => {
        if (!n.thirdParty) return;
        const h = host(n.url); const s = by.get(h) || { req: 0, bytes: 0, tracker: false };
        s.req++; s.bytes += Math.max(0, n.size || 0);
        if (n.classification && n.classification.thirdParty && n.classification.thirdParty.length) s.tracker = true;
        by.set(h, s);
      });
      const out = Array.from(by.entries()).sort((a, b) => b[1].bytes - a[1].bytes).map(([h, s]) => ({ text: h + " · " + s.req + " req" + (s.tracker ? " · tracker" : ""), value: s.bytes }));
      const bytes = out.reduce((s, x) => s + x.value, 0);
      if (!out.length) return { score: 1, display: "none" };
      return { score: bytes > 500 * 1024 ? 0 : bytes > 150 * 1024 ? 0.5 : 1, display: out.length + " domain" + (out.length > 1 ? "s" : "") + " · " + fmtKB(bytes), items: items(out) };
    } });
  add({ id: "redirects", cat: "performance", weight: 0, group: "opportunity", title: "No document redirects", failTitle: "Avoid multiple page redirects",
    desc: "Each redirect of the main document adds a full network round trip before anything can load.",
    run(ctx) {
      const r = ctx.m.redirectCount || 0;
      const hops = ctx.pageNet.filter((n) => n.type === "doc" && n.status >= 300 && n.status < 400).map((n) => ({ url: n.url, text: String(n.status) + " → " + hdr(n.resHeaders, "location") }));
      const count = Math.max(r, hops.length);
      return { score: count > 1 ? 0 : count === 1 ? 0.5 : 1, display: count ? count + " redirect" + (count > 1 ? "s" : "") : "", items: hops };
    } });

  /* Accessibility */
  add({ id: "image-alt", cat: "accessibility", weight: 10, title: "Image elements have [alt] attributes", failTitle: "Image elements do not have [alt] attributes",
    desc: "Informative images need a short text alternative; decorative images should use alt=\"\".",
    run(ctx) {
      const imgs = Array.from(document.querySelectorAll('img, input[type="image"], [role="img"]')).filter((e) => !hiddenFromAT(e));
      if (!imgs.length) return { score: null };
      const bad = imgs.filter((e) => e.localName === "img" || e.localName === "input" ? !e.hasAttribute("alt") && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby") && e.getAttribute("role") !== "presentation" && e.getAttribute("role") !== "none" : !accName(e));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: n.currentSrc || n.src || n.localName }))) };
    } });
  add({ id: "button-name", cat: "accessibility", weight: 10, title: "Buttons have an accessible name", failTitle: "Buttons do not have an accessible name",
    desc: "Screen readers announce a button by its name: give it text, aria-label or aria-labelledby.",
    run(ctx) {
      const els = Array.from(document.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]')).filter((e) => !hiddenFromAT(e) && visible(e));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !accName(e));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "<" + n.localName + ">" }))) };
    } });
  add({ id: "link-name", cat: "accessibility", weight: 7, title: "Links have a discernible name", failTitle: "Links do not have a discernible name",
    desc: "Link text (or aria-label) tells users where the link goes; icon-only links need a label.",
    run(ctx) {
      const els = Array.from(document.querySelectorAll("a[href], [role=link]")).filter((e) => !hiddenFromAT(e) && visible(e));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !accName(e));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: n.getAttribute("href") || "link" }))) };
    } });
  add({ id: "label", cat: "accessibility", weight: 7, title: "Form elements have associated labels", failTitle: "Form elements do not have associated labels",
    desc: "Every input, select and textarea needs a <label>, aria-label or aria-labelledby (a placeholder is not a label).",
    run(ctx) {
      const els = Array.from(document.querySelectorAll("input, select, textarea")).filter((e) => !/^(hidden|submit|reset|button|image)$/.test(e.type) && !hiddenFromAT(e) && visible(e));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !(e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || (e.labels && e.labels.length && Array.from(e.labels).some((l) => l.textContent.trim())) || e.getAttribute("title")));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "<" + n.localName + (n.type ? " type=" + n.type : "") + (n.name ? " name=" + n.name : "") + ">" }))) };
    } });
  add({ id: "color-contrast", cat: "accessibility", weight: 7, title: "Text has sufficient color contrast", failTitle: "Background and foreground colors do not have a sufficient contrast ratio",
    desc: "WCAG AA: at least 4.5:1 for normal text and 3:1 for large text (24 px, or 18.66 px bold). Text over images or gradients is skipped.",
    async run(ctx) {
      const bad = []; let checked = 0, skipped = 0;
      for (let i = 0; i < ctx.all.length && checked < 2500; i++) {
        const el = ctx.all[i];
        if (i % 300 === 0) await tick();
        let hasText = false;
        for (const c of el.childNodes) if (c.nodeType === 3 && c.data.trim().length > 1) { hasText = true; break; }
        if (!hasText || /^(script|style|noscript|template|option)$/.test(el.localName) || hiddenFromAT(el) || !visible(el)) continue;
        const cs = getComputedStyle(el);
        let fg = parseColor(cs.color); if (!fg) continue;
        let bg = { r: 255, g: 255, b: 255, a: 1 }, layers = [], uncertain = false;
        for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
          const s = getComputedStyle(n);
          if (s.backgroundImage && s.backgroundImage !== "none") { uncertain = true; break; }
          const c = parseColor(s.backgroundColor);
          if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; }
        }
        if (uncertain) { skipped++; continue; }
        for (let k = layers.length - 1; k >= 0; k--) bg = blend(layers[k], bg);
        if (fg.a < 1) fg = blend(fg, bg);
        checked++;
        const ratio = contrast(fg, bg);
        const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700;
        const large = size >= 24 || (bold && size >= 18.66);
        const need = large ? 3 : 4.5;
        if (ratio < need) bad.push({ node: el, text: ratio.toFixed(2) + ":1 (needs " + need + ":1) · " + el.textContent.trim().slice(0, 40) });
      }
      if (!checked) return { score: null };
      return { score: bad.length ? 0 : 1, display: bad.length ? bad.length + " element" + (bad.length > 1 ? "s" : "") : "", items: items(bad), note: skipped ? skipped + " text element(s) over images/gradients need a manual check." : "" };
    } });
  add({ id: "document-title", cat: "accessibility", weight: 7, title: "Document has a <title> element", failTitle: "Document doesn't have a <title> element",
    desc: "The title is the first thing screen readers announce and what users see in tabs and search results.",
    run() { return { score: document.title.trim() ? 1 : 0, display: document.title.trim().slice(0, 50) }; } });
  add({ id: "html-has-lang", cat: "accessibility", weight: 7, title: "<html> has a valid [lang] attribute", failTitle: "<html> element does not have a valid [lang] attribute",
    desc: "The language lets screen readers pronounce the text correctly.",
    run() {
      const l = document.documentElement.getAttribute("lang") || "";
      const ok = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/i.test(l.trim());
      return { score: ok ? 1 : 0, display: l || "missing" };
    } });
  add({ id: "meta-viewport", cat: "accessibility", weight: 10, title: "Zooming and scaling are allowed", failTitle: "[user-scalable=\"no\"] is used or [maximum-scale] is less than 5",
    desc: "Users with low vision rely on pinch-zoom. Do not disable it in the viewport meta tag.",
    run() {
      const m = document.querySelector('meta[name="viewport"]');
      if (!m) return { score: null };
      const c = (m.content || "").toLowerCase().replace(/\s+/g, "");
      const noScale = /user-scalable=(no|0)/.test(c);
      const mx = /maximum-scale=([\d.]+)/.exec(c);
      const bad = noScale || (mx && parseFloat(mx[1]) < 5);
      return { score: bad ? 0 : 1, display: bad ? m.content : "", items: bad ? [{ node: m, text: m.content }] : [] };
    } });
  add({ id: "duplicate-id-aria", cat: "accessibility", weight: 10, title: "Referenced IDs are unique", failTitle: "IDs used by ARIA and labels are not unique",
    desc: "IDs referenced by label[for], aria-labelledby, aria-describedby or aria-controls must be unique.",
    run() {
      const refs = new Set();
      document.querySelectorAll("label[for]").forEach((l) => refs.add(l.htmlFor));
      document.querySelectorAll("[aria-labelledby],[aria-describedby],[aria-controls],[aria-owns]").forEach((e) => ["aria-labelledby", "aria-describedby", "aria-controls", "aria-owns"].forEach((a) => (e.getAttribute(a) || "").split(/\s+/).forEach((id) => id && refs.add(id))));
      const bad = [];
      refs.forEach((id) => { let n = 0; try { n = document.querySelectorAll("#" + CSS.escape(id)).length; } catch (e) {} if (n > 1) bad.push({ node: document.getElementById(id), text: "#" + id + " × " + n }); });
      if (!refs.size) return { score: null };
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "heading-order", cat: "accessibility", weight: 3, title: "Heading levels only increase by one", failTitle: "Heading elements are not in a sequentially-descending order",
    desc: "Skipping levels (h2 → h4) breaks the outline screen-reader users navigate by.",
    run() {
      const hs = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).filter((h) => !hiddenFromAT(h));
      if (!hs.length) return { score: null };
      const bad = []; let prev = 0;
      hs.forEach((h) => { const l = +h.localName[1]; if (prev && l > prev + 1) bad.push({ node: h, text: "h" + prev + " → h" + l + " · " + h.textContent.trim().slice(0, 40) }); prev = l; });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "frame-title", cat: "accessibility", weight: 7, title: "<frame> and <iframe> elements have a title", failTitle: "<frame> or <iframe> elements do not have a title",
    desc: "A title describes the frame's content to screen-reader users.",
    run() {
      const fr = Array.from(document.querySelectorAll("iframe, frame")).filter((f) => !hiddenFromAT(f) && visible(f));
      if (!fr.length) return { score: null };
      const bad = fr.filter((f) => !(f.title || f.getAttribute("aria-label")));
      return { score: bad.length ? 0 : 1, items: bad.map((f) => ({ node: f, url: f.src, text: "iframe" })) };
    } });
  add({ id: "tabindex", cat: "accessibility", weight: 7, title: "No element has a [tabindex] greater than 0", failTitle: "Some elements have a [tabindex] value greater than 0",
    desc: "Positive tabindex values create a confusing focus order. Use 0 or -1 and fix the DOM order instead.",
    run() {
      const bad = Array.from(document.querySelectorAll("[tabindex]")).filter((e) => parseInt(e.getAttribute("tabindex"), 10) > 0);
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "tabindex=" + n.getAttribute("tabindex") }))) };
    } });
  const ROLES = new Set("alert alertdialog application article banner blockquote button caption cell checkbox code columnheader combobox complementary contentinfo definition deletion dialog directory document emphasis feed figure form generic grid gridcell group heading img insertion link list listbox listitem log main mark marquee math menu menubar menuitem menuitemcheckbox menuitemradio meter navigation none note option paragraph presentation progressbar radio radiogroup region row rowgroup rowheader scrollbar search searchbox separator slider spinbutton status strong subscript superscript switch tab table tablist tabpanel term textbox time timer toolbar tooltip tree treegrid treeitem doc-abstract doc-acknowledgments doc-afterword doc-appendix doc-backlink doc-biblioentry doc-bibliography doc-biblioref doc-chapter doc-colophon doc-conclusion doc-cover doc-credit doc-credits doc-dedication doc-endnote doc-endnotes doc-epigraph doc-epilogue doc-errata doc-example doc-footnote doc-foreword doc-glossary doc-glossref doc-index doc-introduction doc-noteref doc-notice doc-pagebreak doc-pagelist doc-part doc-preface doc-prologue doc-pullquote doc-qna doc-subtitle doc-tip doc-toc graphics-document graphics-object graphics-symbol".split(" "));
  add({ id: "aria-roles", cat: "accessibility", weight: 7, title: "[role] values are valid", failTitle: "[role] values are not valid",
    desc: "Misspelled or invented roles are ignored by assistive technology.",
    run() {
      const els = Array.from(document.querySelectorAll("[role]"));
      if (!els.length) return { score: null };
      const bad = els.filter((e) => !e.getAttribute("role").trim().split(/\s+/).some((r) => ROLES.has(r)));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "role=" + n.getAttribute("role") }))) };
    } });
  add({ id: "aria-hidden-focus", cat: "accessibility", weight: 7, title: "[aria-hidden=\"true\"] elements contain no focusable descendants", failTitle: "[aria-hidden=\"true\"] elements contain focusable descendants",
    desc: "Focusable elements inside aria-hidden content are reachable by keyboard but invisible to screen readers.",
    run() {
      const hid = Array.from(document.querySelectorAll('[aria-hidden="true"]'));
      if (!hid.length) return { score: null };
      const bad = [];
      hid.forEach((h) => h.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').forEach((f) => { if (f.getAttribute("tabindex") !== "-1" && !f.disabled && visible(f)) bad.push({ node: f, text: "<" + f.localName + "> inside aria-hidden" }); }));
      return { score: bad.length ? 0 : 1, items: items(bad) };
    } });
  add({ id: "list", cat: "accessibility", weight: 7, title: "Lists contain only <li> elements", failTitle: "Lists do not contain only <li> elements",
    desc: "<ul> and <ol> may only contain <li>, <script> and <template> as direct children.",
    run() {
      const lists = Array.from(document.querySelectorAll("ul, ol"));
      if (!lists.length) return { score: null };
      const bad = lists.filter((l) => Array.from(l.children).some((c) => !/^(li|script|template)$/.test(c.localName) && !/^(listitem|none|presentation)$/.test(c.getAttribute("role") || "")));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "<" + n.localName + "> with non-<li> children" }))) };
    } });
  add({ id: "target-size", cat: "accessibility", weight: 7, title: "Touch targets are large enough", failTitle: "Touch targets are smaller than 24×24 px",
    desc: "WCAG 2.2 (2.5.8): interactive targets should be at least 24×24 CSS pixels, unless a 24 px circle centred on them does not touch any other target. Links inside a sentence are exempt.",
    run(ctx) {
      const bad = [];
      const targets = [];
      document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [role="checkbox"], [role="tab"]').forEach((e) => {
        if (hiddenFromAT(e) || !visible(e)) return;
        targets.push({ e, r: e.getBoundingClientRect() });
      });
      const small = targets.filter((t) => t.r.width < 24 || t.r.height < 24);
      const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      const circleHitsRect = (c, r) => { const dx = Math.max(r.left - c.x, 0, c.x - r.right), dy = Math.max(r.top - c.y, 0, c.y - r.bottom); return dx * dx + dy * dy < 144; };
      small.forEach((t) => {
        const e = t.e, r = t.r;
        if (e.localName === "a" && getComputedStyle(e).display === "inline" && e.parentElement && e.parentElement.textContent.trim().length > e.textContent.trim().length + 20) return;
        const c = center(r);
        // spacing exception: the 24 px circle touches no other target and no other small target's circle
        const crowded = targets.some((o) => o !== t && !o.e.contains(e) && !e.contains(o.e) && circleHitsRect(c, o.r)) ||
                        small.some((o) => o !== t && Math.hypot(center(o.r).x - c.x, center(o.r).y - c.y) < 24);
        if (!crowded) return;
        bad.push({ node: e, text: Math.round(r.width) + "×" + Math.round(r.height) + " px · " + (accName(e) || e.localName).slice(0, 30) });
      });
      return { score: bad.length ? (bad.length < 3 ? 0.5 : 0) : 1, display: bad.length ? bad.length + " target" + (bad.length > 1 ? "s" : "") : "", items: items(bad) };
    } });
  add({ id: "bypass", cat: "accessibility", weight: 3, title: "The page has a main landmark or a skip link", failTitle: "The page does not have a main landmark or skip link",
    desc: "A <main> element (or a \"skip to content\" link) lets keyboard and screen-reader users jump past repeated navigation.",
    run() {
      const ok = document.querySelector('main, [role="main"]') || Array.from(document.querySelectorAll('a[href^="#"]')).slice(0, 3).some((a) => /skip|content|main/i.test(a.textContent));
      return { score: ok ? 1 : 0 };
    } });
  add({ id: "video-caption", cat: "accessibility", weight: 10, title: "<video> elements have captions", failTitle: "<video> elements do not contain a <track> element with [kind=\"captions\"]",
    desc: "Captions make video content available to deaf and hard-of-hearing users.",
    run() {
      const v = Array.from(document.querySelectorAll("video")).filter(visible);
      if (!v.length) return { score: null };
      const bad = v.filter((x) => !x.querySelector('track[kind="captions"], track[kind="subtitles"]') && !x.muted);
      return { score: bad.length ? 0 : 1, items: bad.map((n) => ({ node: n, text: n.currentSrc || "video" })) };
    } });

  /* Best practices */
  const isLocal = () => /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.hostname.endsWith(".localhost");
  add({ id: "is-on-https", cat: "best-practices", weight: 5, title: "Uses HTTPS", failTitle: "Does not use HTTPS",
    desc: "All pages should be served over HTTPS, and should not load insecure (http://) sub-resources.",
    run(ctx) {
      const pageOk = location.protocol === "https:" || isLocal();
      const mixed = ctx.pageNet.filter((n) => /^http:/.test(n.url) && !/^http:\/\/(localhost|127\.)/.test(n.url));
      return { score: pageOk && !mixed.length ? 1 : 0, display: pageOk ? (mixed.length ? mixed.length + " insecure request" + (mixed.length > 1 ? "s" : "") : "") : "page served over http", items: items(mixed.map((n) => ({ url: n.url, text: n.type }))) };
    } });
  add({ id: "errors-in-console", cat: "best-practices", weight: 5, title: "No browser errors logged to the console", failTitle: "Browser errors were logged to the console",
    desc: "Errors in the console point to unresolved problems: failed requests, script errors, CSP blocks.",
    run(ctx) {
      const errs = ctx.logs.filter((l) => l.type === "error" && !l.restored);
      return { score: errs.length ? 0 : 1, display: errs.length ? errs.length + " error" + (errs.length > 1 ? "s" : "") : "", items: items(errs.map((e) => ({ text: e.text.slice(0, 160), src: e.source }))) };
    } });
  add({ id: "image-aspect-ratio", cat: "best-practices", weight: 5, title: "Displays images with correct aspect ratio", failTitle: "Displays images with incorrect aspect ratio",
    desc: "Images displayed with a different aspect ratio than their natural one look stretched (use object-fit or matching dimensions).",
    run() {
      const bad = [];
      document.querySelectorAll("img").forEach((img) => {
        if (!img.naturalWidth || !visible(img)) return;
        const cs = getComputedStyle(img); if (cs.objectFit && cs.objectFit !== "fill") return;
        const r = img.getBoundingClientRect(); if (r.width < 5 || r.height < 5) return;
        const nat = img.naturalWidth / img.naturalHeight, disp = r.width / r.height;
        if (Math.abs(nat - disp) / nat > 0.05) bad.push({ node: img, text: "natural " + nat.toFixed(2) + " · displayed " + disp.toFixed(2) });
      });
      return { score: bad.length ? 0 : 1, items: items(bad) };
    } });
  add({ id: "image-size-responsive", cat: "best-practices", weight: 5, title: "Serves images with appropriate resolution", failTitle: "Serves images with low resolution",
    desc: "Images should have at least the displayed size × device pixel ratio (up to 2×), or they look blurry.",
    run(ctx) {
      const bad = [];
      document.querySelectorAll("img").forEach((img) => {
        if (!img.naturalWidth || !visible(img) || /\.svg(\?|$)/i.test(img.currentSrc || img.src)) return;
        const r = img.getBoundingClientRect(); if (r.width < 32) return;
        const need = r.width * Math.min(ctx.dpr, 2) * 0.75;
        if (img.naturalWidth < need) bad.push({ node: img, text: img.naturalWidth + " px wide, needs ≥ " + Math.round(need) });
      });
      return { score: bad.length ? 0 : 1, items: items(bad) };
    } });
  add({ id: "doctype", cat: "best-practices", weight: 5, title: "Page has the HTML doctype", failTitle: "Page lacks the HTML doctype, thus triggering quirks-mode",
    desc: "<!DOCTYPE html> prevents the browser from using quirks mode.",
    run() { return { score: document.doctype && document.doctype.name.toLowerCase() === "html" && document.compatMode === "CSS1Compat" ? 1 : 0, display: document.compatMode }; } });
  add({ id: "charset", cat: "best-practices", weight: 5, title: "Properly defines charset", failTitle: "Charset declaration is missing or occurs too late in the HTML",
    desc: "Declare UTF-8 in the Content-Type header or with <meta charset> in the first 1024 bytes.",
    run(ctx) {
      const ct = ctx.doc ? hdr(ctx.doc.resHeaders, "content-type") : "";
      const meta = document.querySelector("meta[charset], meta[http-equiv='Content-Type' i]");
      return { score: /charset=/i.test(ct) || meta ? 1 : 0, display: document.characterSet };
    } });
  add({ id: "passive-listeners", cat: "best-practices", weight: 5, title: "Uses passive listeners to improve scrolling performance", failTitle: "Does not use passive listeners to improve scrolling performance",
    desc: "touchstart, touchmove and wheel listeners on the document should be {passive: true} unless they call preventDefault(), or scrolling waits for them.",
    run(ctx) {
      if (!ctx.api.page.listenerTracking) return { score: null, display: "n/a" };
      const bad = [];
      [[window, "window"], [document, "document"], [document.documentElement, "html"], [document.body, "body"]].forEach(([t, name]) => {
        if (!t) return;
        (ctx.api.page.listeners(t) || []).forEach((l) => { if (/^(touchstart|touchmove|wheel|mousewheel)$/.test(l.type) && !l.passive) bad.push({ text: name + " · " + l.type + (l.where ? " · " + l.where.split("@").pop() : "") }); });
      });
      const r = { score: bad.length ? 0 : 1, items: bad };
      if (!ctx.api.page.earlyCapture) r.note = "Reload & analyze to include listeners added during page start-up.";
      return r;
    } });
  add({ id: "no-unload-listeners", cat: "best-practices", weight: 5, title: "Avoids unload event listeners", failTitle: "Registers an unload listener",
    desc: "unload handlers are unreliable on mobile and disable the back/forward cache. Use pagehide or visibilitychange.",
    run(ctx) {
      const bad = [];
      try { if (window && window.onunload) bad.push({ text: "window.onunload" }); } catch (e) {}
      if (ctx.api.page.listenerTracking) (ctx.api.page.listeners(window) || []).forEach((l) => { if (l.type === "unload") bad.push({ text: "window unload listener" + (l.where ? " · " + l.where.split("@").pop() : "") }); });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "js-libraries", cat: "best-practices", weight: 5, title: "Avoids front-end JavaScript libraries with known security vulnerabilities", failTitle: "Includes front-end JavaScript libraries with known security vulnerabilities",
    desc: "Libraries detected on the page; outdated versions with published vulnerabilities are flagged.",
    run(ctx) {
      const W = ctx.api.page.window, found = [], bad = [];
      const g = (fn) => { try { return fn(); } catch (e) { return null; } };
      const ver = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
      const jq = g(() => W.jQuery && W.jQuery.fn && W.jQuery.fn.jquery);
      if (jq) { found.push("jQuery " + jq); if (ver(jq, "3.5.0") < 0) bad.push({ text: "jQuery " + jq + " — XSS in htmlPrefilter (CVE-2020-11022, CVE-2020-11023); update to ≥ 3.5.0" }); }
      const lo = g(() => W._ && W._.VERSION && typeof W._.debounce === "function" && W._.VERSION);
      if (lo) { found.push("Lodash " + lo); if (ver(lo, "4.17.21") < 0) bad.push({ text: "Lodash " + lo + " — command injection / prototype pollution (CVE-2021-23337, CVE-2020-8203); update to ≥ 4.17.21" }); }
      const ng = g(() => W.angular && W.angular.version && W.angular.version.full);
      if (ng) { found.push("AngularJS " + ng); bad.push({ text: "AngularJS " + ng + " — end of life since Jan 2022, no security fixes" }); }
      const bs = g(() => (W.bootstrap && W.bootstrap.Tooltip && W.bootstrap.Tooltip.VERSION) || (W.jQuery && W.jQuery.fn.tooltip && W.jQuery.fn.tooltip.Constructor && W.jQuery.fn.tooltip.Constructor.VERSION));
      if (bs) { found.push("Bootstrap " + bs); if (ver(bs, "3.4.1") < 0 || (ver(bs, "4.0.0") >= 0 && ver(bs, "4.3.1") < 0)) bad.push({ text: "Bootstrap " + bs + " — XSS in tooltip/popover data-template (CVE-2019-8331); update to 3.4.1 / ≥ 4.3.1" }); }
      const mo = g(() => W.moment && W.moment.version);
      if (mo) { found.push("Moment " + mo); if (ver(mo, "2.29.4") < 0) bad.push({ text: "Moment " + mo + " — ReDoS in RFC 2822 parsing (CVE-2022-31129); update to ≥ 2.29.4" }); }
      const rv = g(() => W.React && W.React.version); if (rv) found.push("React " + rv);
      const vv = g(() => W.Vue && W.Vue.version); if (vv) found.push("Vue " + vv);
      if (!found.length) return { score: null, display: "none detected" };
      return { score: bad.length ? 0 : 1, display: found.join(", "), items: bad };
    } });
  add({ id: "csp-xss", cat: "best-practices", weight: 0, title: "Content-Security-Policy is effective against XSS", failTitle: "No effective Content-Security-Policy against XSS",
    desc: "A strict CSP (script-src with nonces or hashes and 'strict-dynamic', no 'unsafe-inline') makes cross-site scripting much harder.",
    run(ctx) {
      const pol = ctx.doc ? (ctx.doc.resHeaders || []).filter((h) => h.name.toLowerCase() === "content-security-policy").map((h) => h.value) : [];
      document.querySelectorAll('meta[http-equiv="Content-Security-Policy" i]').forEach((m) => pol.push(m.content));
      if (!pol.length) return { score: null, display: "Response policy unavailable",
        note: "No CSP meta tag was found. Safari does not expose the document response headers here." };
      const all = pol.join(";").toLowerCase();
      const script = /(?:^|;)\s*script-src\s+([^;]+)/.exec(all) || /(?:^|;)\s*default-src\s+([^;]+)/.exec(all);
      if (!script) return { score: 0, display: "no script-src", items: pol.map((p) => ({ text: p.slice(0, 200) })) };
      const v = script[1];
      const strict = /'(nonce-|sha(256|384|512)-)/.test(v) || (!/'unsafe-inline'/.test(v) && !/(^|\s)(https?:|\*|data:)(\s|$)/.test(v));
      return { score: strict ? 1 : 0, display: strict ? "" : "script-src allows inline/any source", items: pol.map((p) => ({ text: p.slice(0, 200) })) };
    } });
  add({ id: "paste-preventing-inputs", cat: "best-practices", weight: 5, title: "Allows users to paste into input fields", failTitle: "Prevents users from pasting into input fields",
    desc: "Blocking paste (e.g. in password fields) hurts usability and pushes users to weaker passwords.",
    run(ctx) {
      const bad = [];
      document.querySelectorAll("input, textarea").forEach((i) => {
        const a = (i.getAttribute("onpaste") || "").replace(/\s/g, "");
        if (/returnfalse|preventDefault/.test(a)) bad.push({ node: i, text: "onpaste=\"" + i.getAttribute("onpaste") + "\"" });
      });
      return { score: bad.length ? 0 : 1, items: bad };
    } });

  /* SEO */
  add({ id: "viewport", cat: "seo", weight: 10, title: "Has a <meta name=\"viewport\"> tag with width or initial-scale", failTitle: "Does not have a <meta name=\"viewport\"> tag with width or initial-scale",
    desc: "Without it, mobile browsers render the page at desktop width and shrink it.",
    run() { const m = document.querySelector('meta[name="viewport"]'); return { score: m && /width|initial-scale/.test(m.content) ? 1 : 0, display: m ? m.content : "missing" }; } });
  add({ id: "seo-title", cat: "seo", weight: 10, title: "Document has a <title> element", failTitle: "Document doesn't have a <title> element",
    desc: "Search engines show the title as the headline of the result.",
    run() { const t = document.title.trim(); return { score: t ? 1 : 0, display: t ? t.length + " characters" : "" }; } });
  add({ id: "meta-description", cat: "seo", weight: 10, title: "Document has a meta description", failTitle: "Document does not have a meta description",
    desc: "The meta description is often used as the snippet in search results.",
    run() { const m = document.querySelector('meta[name="description" i]'); const c = m && (m.content || "").trim(); return { score: c ? 1 : 0, display: c ? c.length + " characters" : "" }; } });
  add({ id: "http-status-code", cat: "seo", weight: 10, title: "Page has a successful HTTP status code", failTitle: "Page has an unsuccessful HTTP status code",
    desc: "Pages answered with 4xx/5xx may not be indexed.",
    run(ctx) { if (!ctx.doc || !ctx.doc.status) return { score: null }; return { score: ctx.doc.status < 400 ? 1 : 0, display: String(ctx.doc.status) }; } });
  add({ id: "is-crawlable", cat: "seo", weight: 10, title: "Page isn't blocked from indexing", failTitle: "Page is blocked from indexing",
    desc: "A robots meta tag or X-Robots-Tag header with noindex keeps the page out of search results.",
    run(ctx) {
      const bad = [];
      document.querySelectorAll('meta[name="robots" i], meta[name="googlebot" i]').forEach((m) => { if (/noindex|none/i.test(m.content)) bad.push({ node: m, text: m.name + ": " + m.content }); });
      const x = ctx.doc ? hdr(ctx.doc.resHeaders, "x-robots-tag") : "";
      if (/noindex|none/i.test(x)) bad.push({ text: "X-Robots-Tag: " + x });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "link-text", cat: "seo", weight: 7, title: "Links have descriptive text", failTitle: "Links do not have descriptive text",
    desc: "Generic link text such as \"click here\" or \"read more\" gives search engines and users no context.",
    run() {
      const GENERIC = /^(click here|click this|here|this|more|read more|learn more|go|start|right here|link|details|info|clicca qui|qui|leggi di più|altro|ici|cliquez ici|en savoir plus|hier|mehr|más|aquí|leer más)$/i;
      const links = Array.from(document.querySelectorAll("a[href]")).filter((a) => visible(a) && !/^(#|javascript:)/i.test(a.getAttribute("href")));
      if (!links.length) return { score: null };
      const bad = links.filter((a) => GENERIC.test(a.textContent.trim().replace(/[.…›»→]+$/, "").trim()));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: "\"" + n.textContent.trim() + "\" → " + n.getAttribute("href") }))) };
    } });
  add({ id: "crawlable-anchors", cat: "seo", weight: 7, title: "Links are crawlable", failTitle: "Links are not crawlable",
    desc: "Search engines follow <a href> URLs only. Links built with javascript: or without href are not crawlable.",
    run() {
      const bad = Array.from(document.querySelectorAll("a")).filter((a) => visible(a) && ((/^javascript:/i.test(a.getAttribute("href") || "") && !/^javascript:void\(0\);?$/i.test(a.getAttribute("href"))) || (!a.hasAttribute("href") && (a.hasAttribute("onclick") || a.getAttribute("role") === "link"))));
      return { score: bad.length ? 0 : 1, items: items(bad.map((n) => ({ node: n, text: (n.getAttribute("href") || "no href") + " · " + n.textContent.trim().slice(0, 30) }))) };
    } });
  add({ id: "seo-image-alt", cat: "seo", weight: 7, title: "Image elements have [alt] attributes", failTitle: "Image elements do not have [alt] attributes",
    desc: "Alt text helps search engines understand images (image search, context).",
    run(ctx) { return ctx.result("image-alt"); } });
  add({ id: "hreflang", cat: "seo", weight: 3, title: "Document has a valid hreflang", failTitle: "Document doesn't have a valid hreflang",
    desc: "hreflang alternates must use valid language codes (or x-default) and absolute URLs.",
    run() {
      const ls = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]'));
      if (!ls.length) return { score: null };
      const bad = ls.filter((l) => !/^(x-default|[a-z]{2,3}(-[A-Za-z]{4})?(-([A-Za-z]{2}|\d{3}))?)$/i.test(l.hreflang) || !/^https?:\/\//.test(l.getAttribute("href") || ""));
      return { score: bad.length ? 0 : 1, items: bad.map((l) => ({ node: l, text: l.hreflang + " → " + l.getAttribute("href") })) };
    } });
  add({ id: "canonical", cat: "seo", weight: 3, title: "Document has a valid rel=canonical", failTitle: "Document does not have a valid rel=canonical",
    desc: "One absolute canonical URL avoids duplicate-content problems.",
    run() {
      const c = Array.from(document.querySelectorAll('link[rel="canonical"]'));
      if (!c.length) return { score: null };
      if (c.length > 1) return { score: 0, display: c.length + " canonical links", items: c.map((l) => ({ node: l, text: l.getAttribute("href") })) };
      const href = c[0].getAttribute("href") || "";
      let ok = /^https?:\/\//.test(href);
      try { if (ok && new URL(href).pathname === "/" && location.pathname !== "/") ok = false; } catch (e) { ok = false; }
      return { score: ok ? 1 : 0, display: href };
    } });
  add({ id: "font-size", cat: "seo", weight: 7, title: "Document uses legible font sizes", failTitle: "Document doesn't use legible font sizes",
    desc: "On mobile, at least 60% of the text should be 12 px or larger.",
    run(ctx) {
      if (ctx.mode !== "mobile") return { score: null, display: "mobile only" };
      let total = 0, small = 0; const bad = [];
      ctx.all.forEach((el) => {
        let len = 0; el.childNodes.forEach((c) => { if (c.nodeType === 3) len += c.data.trim().length; });
        if (!len || !visible(el)) return;
        const fs = parseFloat(getComputedStyle(el).fontSize);
        total += len; if (fs < 12) { small += len; if (bad.length < 20) bad.push({ node: el, text: fs + " px · " + el.textContent.trim().slice(0, 40) }); }
      });
      if (!total) return { score: null };
      const pct = (total - small) / total * 100;
      return { score: pct >= 60 ? 1 : 0, display: Math.round(pct) + "% legible text", items: pct >= 60 ? [] : bad };
    } });
  add({ id: "robots-txt", cat: "seo", weight: 7, title: "robots.txt is valid", failTitle: "robots.txt is not valid",
    desc: "A malformed robots.txt can stop search engines from crawling the site.",
    async run() {
      if (!/^https?:$/.test(location.protocol)) return { score: null };
      let res; try { res = await modules.network.fetch(location.origin + "/robots.txt", { credentials: "omit", cache: "no-cache" }); } catch (e) { return { score: null, display: "could not fetch" }; }
      if (res.status >= 500) return { score: 0, display: "HTTP " + res.status };
      if (res.status >= 400) return { score: null, display: "none (HTTP " + res.status + ")" };
      const txt = await res.text();
      if (/<html|<!doctype/i.test(txt.slice(0, 200))) return { score: 0, display: "returns an HTML page" };
      const bad = [];
      txt.split(/\r?\n/).forEach((line, i) => {
        const l = line.replace(/#.*/, "").trim(); if (!l) return;
        const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(l);
        if (!m) { bad.push({ text: "line " + (i + 1) + ": " + line.slice(0, 80) }); return; }
        if (!/^(user-agent|allow|disallow|sitemap|crawl-delay|host|clean-param|request-rate|visit-time|noindex)$/i.test(m[1])) bad.push({ text: "line " + (i + 1) + ": unknown directive " + m[1] });
        else if (/^sitemap$/i.test(m[1]) && !/^https?:\/\//.test(m[2])) bad.push({ text: "line " + (i + 1) + ": sitemap must be an absolute URL" });
      });
      if (/^\s*user-agent\s*:\s*\*\s*$[\s\S]*?^\s*disallow\s*:\s*\/\s*$/im.test(txt)) bad.push({ text: "Disallow: / for every user agent — the whole site is blocked" });
      return { score: bad.length ? 0 : 1, items: bad };
    } });
  add({ id: "structured-data", cat: "seo", weight: 0, title: "Structured data is valid JSON-LD", failTitle: "Structured data contains invalid JSON-LD",
    desc: "JSON-LD blocks must be valid JSON with an @context/@type to be used for rich results.",
    run() {
      const blocks = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      if (!blocks.length) return { score: null, display: "none" };
      const bad = [], types = [];
      blocks.forEach((b, i) => {
        try { const d = JSON.parse(b.textContent); [].concat(d["@graph"] || d).forEach((x) => x && x["@type"] && types.push([].concat(x["@type"]).join("/"))); }
        catch (e) { bad.push({ node: b, text: "block " + (i + 1) + ": " + e.message }); }
      });
      return { score: bad.length ? 0 : 1, display: types.slice(0, 5).join(", "), items: bad };
    } });

  /* ── runner ────────────────────────────────────────────────────── */
  async function runAudits(api, cats, onProgress) {
    const t0 = Date.now();
    onProgress("Collecting metrics…", 0.02);
    const m = await collectMetrics(api);
    const net = api.network.list().filter(entry => !entry.historical);
    const docEntry = net.filter((n) => n.type === "doc" && n.url.split("#")[0] === location.href.split("#")[0]).pop() || net.filter((n) => n.type === "doc").pop() || null;
    const pageNet = docEntry ? net.filter((n) => n.t0 >= docEntry.t0 - 5) : net;
    const sizes = new Map(pageNet.map(entry => [entry.url, entry.size]));
    const results = {};
    const ctx = {
      api, m, mode: api.isMobile ? "mobile" : "desktop",
      dpr: window.devicePixelRatio || 1, vw: innerWidth, vh: innerHeight,
      all: elementsOf(api), net, pageNet, doc: docEntry, logs: api.console.list(),
      sizeOf(url) { return sizes.get(url) ?? null; },
      rules(fn, deep) {
        const walk = (rules, sheet) => { for (let i = 0; i < rules.length; i++) { const r = rules[i]; fn(r, sheet); let k = null; try { k = r.cssRules; } catch (e) {} if (k && r.type !== 1) walk(k, sheet); } };
        Array.from(document.styleSheets).forEach((s) => { let rs = null; try { rs = s.cssRules; } catch (e) { return; } if (rs) walk(rs, s); });
      },
      result(id) { return results[id] ? Object.assign({}, results[id]) : { score: null }; }
    };
    const list = A.filter((a) => cats.indexOf(a.cat) >= 0 || (a.id === "image-alt" && cats.indexOf("seo") >= 0));
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      onProgress(a.title, 0.05 + 0.95 * i / list.length);
      await tick();
      let r;
      try { r = await a.run(ctx); } catch (e) { r = { score: null, display: "error", note: "Audit failed: " + e.message }; }
      results[a.id] = r || { score: null };
    }
    const report = {
      tool: "MobiDevTools Pharos", version: api.version, url: api.maskCredentials ? maskURL(location.href) : location.href, title: document.title,
      fetchTime: new Date().toISOString(), mode: ctx.mode, userAgent: navigator.userAgent,
      viewport: innerWidth + "×" + innerHeight + " @" + ctx.dpr + "x", duration: Date.now() - t0,
      metrics: { fcp: m.fcp, lcp: m.lcp, cls: m.cls, tbt: m.tbt, ttfb: m.ttfb, inp: m.inp },
      categories: {}, audits: {}
    };
    CATS.forEach((c) => {
      if (cats.indexOf(c.id) < 0) return;
      const auds = A.filter((a) => a.cat === c.id).map((a) => {
        const r = results[a.id] || { score: null };
        return { id: a.id, cat: a.cat, title: r.score != null && r.score < 0.9 && a.failTitle ? a.failTitle : a.title, desc: a.desc, weight: a.weight, group: a.metric ? "metric" : (a.group || "audit"),
                 score: r.score, display: r.display || "", note: r.note || "", items: api.maskCredentials ? (r.items || []).map(item => ({
                   ...item, url: item.url ? maskURL(item.url) : item.url, text: maskText(item.text),
                 })) : r.items || [], numeric: r.numeric };
      });
      // TBT not measurable → its weight goes to the other metrics proportionally (already excluded by catScore)
      report.categories[c.id] = { id: c.id, title: c.title, score: catScore(auds) };
      auds.forEach((a) => { report.audits[a.id] = a; });
    });
    return report;
  }

  /* ── HTML export ───────────────────────────────────────────────── */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c])); }
  function describeNode(n) {
    try { const x = (n); let s = "<" + x.localName; if (x.id) s += " id=\"" + x.id + "\""; const c = x.getAttribute("class"); if (c) s += " class=\"" + c.slice(0, 60) + "\""; return s + ">"; } catch (e) { return ""; }
  }
  function reportToHTML(rep) {
    const color = (s) => s == null ? "#888" : s >= 90 ? "#0cce6b" : s >= 50 ? "#ffa400" : "#ff4e42";
    let h = "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\"><title>Pharos report — " + esc(rep.title || rep.url) + "</title><style>"
      + "body{font:14px/1.5 system-ui,sans-serif;margin:0;background:#f6f7f9;color:#202124}header{background:#202124;color:#fff;padding:20px}header a{color:#8ab4f8}main{max-width:900px;margin:0 auto;padding:16px}"
      + ".gauges{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin:20px 0}.g{text-align:center;width:120px}.g b{display:block;font-size:34px}.cat{background:#fff;border-radius:8px;padding:16px;margin:16px 0;box-shadow:0 1px 3px #0002}"
      + "h2{margin:0 0 8px}.a{border-top:1px solid #eee;padding:8px 0}.a summary{cursor:pointer}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}.d{color:#666;font-size:13px}.it{font:12px monospace;color:#444;padding-left:18px;word-break:break-all}.v{float:right;color:#666}"
      + "</style></head><body><header><div style=\"font-size:20px;font-weight:600\">Pharos report</div><div><a href=\"" + esc(rep.url) + "\">" + esc(rep.url) + "</a></div><div style=\"opacity:.7;font-size:12px\">" + esc(rep.fetchTime) + " · " + esc(rep.mode) + " · " + esc(rep.viewport) + " · MobiDevTools " + esc(rep.version) + "</div></header><main><div class=\"gauges\">";
    Object.values(rep.categories).forEach((c) => { h += "<div class=\"g\"><b style=\"color:" + color(c.score) + "\">" + (c.score == null ? "—" : c.score) + "</b>" + esc(c.title) + "</div>"; });
    h += "</div><p class=\"d\">Measured on this device during this page load, without throttling. Metric scores use Lighthouse's scoring curves.</p>";
    Object.values(rep.categories).forEach((c) => {
      h += "<section class=\"cat\"><h2>" + esc(c.title) + " <span style=\"color:" + color(c.score) + "\">" + (c.score == null ? "—" : c.score) + "</span></h2>";
      const auds = Object.values(rep.audits).filter((a) => a.cat === c.id).sort((a, b) => (a.score == null ? 2 : a.score) - (b.score == null ? 2 : b.score));
      auds.forEach((a) => {
        const s = a.score == null ? null : Math.round(a.score * 100);
        h += "<details class=\"a\"><summary><span class=\"dot\" style=\"background:" + color(s) + "\"></span>" + esc(a.title) + (a.display ? "<span class=\"v\">" + esc(a.display) + "</span>" : "") + "</summary><div class=\"d\">" + esc(a.desc) + (a.note ? "<br><i>" + esc(a.note) + "</i>" : "") + "</div>";
        (a.items || []).forEach((it) => { h += "<div class=\"it\">" + esc([it.node ? describeNode(it.node) : "", it.url || "", it.text || "", it.value != null && !it.raw ? fmtKB(it.value) : (it.raw ? it.value : "")].filter(Boolean).join(" · ")) + "</div>"; });
        h += "</details>";
      });
      h += "</section>";
    });
    return h + "<p class=\"d\" style=\"text-align:center\">Generated by MobiDevTools Pharos</p></main></body></html>";
  }
  function reportToJSON(rep) {
    return JSON.stringify(rep, (k, v) => (v && typeof v === "object" && v.nodeType === 1) ? describeNode(v) : v, 2);
  }

  /* ── UI ────────────────────────────────────────────────────────── */
  const CSS = `
    .ph-wrap { flex:1; overflow:auto; min-height:0; -webkit-overflow-scrolling:touch; }
    .ph-start { padding:18px 14px; display:flex; flex-direction:column; gap:12px; max-width:560px; }
    .ph-h { font:600 15px var(--ui); color:var(--wht); display:flex; align-items:center; gap:8px; }
    .ph-sub { font:12px/1.55 var(--ui); color:var(--dim); }
    .ph-cats { display:flex; flex-wrap:wrap; gap:6px 14px; }
    .ph-cats label { display:flex; align-items:center; gap:6px; font:13px var(--ui); color:var(--wht); }
    .ph-btns { display:flex; flex-wrap:wrap; gap:8px; }
    .ph-btn { background:var(--acc); color:var(--glow-on-fill, #111); border:0; border-radius:4px; padding:${"var(--ph-pad, 8px 16px)"}; font:600 13px var(--ui); cursor:pointer; min-height:var(--touch-sm); }
    .ph-btn.sec { background:var(--bg3); color:var(--wht); }
    .ph-progress { padding:30px 16px; text-align:center; font:13px var(--ui); color:var(--wht); }
    .ph-bar { height:4px; background:var(--bg3); border-radius:2px; margin:14px auto; max-width:360px; overflow:hidden; }
    .ph-bar > div { height:100%; background:var(--acc); transition:width .2s; }
    .ph-step { color:var(--dim); font-size:11px; min-height:16px; }
    .ph-top { display:flex; flex-wrap:wrap; justify-content:center; gap:${"10px 22px"}; padding:14px 8px 8px; border-bottom:1px solid var(--bdr); }
    .ph-gauge { display:flex; flex-direction:column; align-items:center; gap:4px; cursor:pointer; width:84px; -webkit-tap-highlight-color:transparent; }
    .ph-gauge svg { width:64px; height:64px; }
    .ph-gauge .t { font:12px var(--ui); color:var(--wht); text-align:center; }
    .ph-gauge .d { font:10px var(--ui); }
    .ph-meta { font:11px var(--ui); color:var(--dim); text-align:center; padding:6px 10px 10px; }
    .ph-actions { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; padding:0 8px 10px; border-bottom:1px solid var(--bdr); }
    .ph-cat { padding:6px 12px 14px; border-bottom:6px solid var(--bg1); }
    .ph-cat-h { display:flex; align-items:center; gap:10px; padding:10px 0; font:600 15px var(--ui); color:var(--wht); }
    .ph-metrics { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:6px; margin-bottom:10px; }
    .ph-metric { background:var(--bg1); border-radius:4px; padding:7px 10px; border-left:3px solid var(--dim); }
    .ph-metric .n { font:11px var(--ui); color:var(--dim); }
    .ph-metric .v { font:600 18px var(--ui); }
    .ph-group { font:600 10px var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:12px 0 4px; display:flex; align-items:center; gap:6px; cursor:pointer; }
    .ph-audit { border-top:1px solid var(--bdr); }
    .ph-ah { display:flex; align-items:center; gap:8px; padding:8px 2px; cursor:pointer; min-height:var(--touch-sm); -webkit-tap-highlight-color:transparent; }
    .ph-ic { width:12px; height:12px; flex-shrink:0; }
    .ph-at { flex:1; font:13px var(--ui); color:var(--wht); }
    .ph-av { font:12px var(--ui); color:var(--dim); text-align:right; max-width:45%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .ph-chev { color:var(--dim); font-size:9px; width:10px; }
    .ph-ab { display:none; padding:0 4px 10px 22px; }
    .ph-audit.open .ph-ab { display:block; }
    .ph-desc { font:12px/1.55 var(--ui); color:var(--dim); margin-bottom:6px; }
    .ph-note { font:11px var(--ui); color:var(--org); margin-bottom:6px; }
    .ph-item { display:flex; align-items:center; gap:8px; padding:4px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); font:11px var(--mono); color:var(--wht); }
    .ph-item .x { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .ph-item .k { color:var(--dim); flex-shrink:0; }
    .ph-node { color:var(--acc); cursor:pointer; flex-shrink:0; max-width:50%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .ph-node:hover { text-decoration:underline; }
    .ph-url { color:var(--acc); }
    .ph-hidden { display:none; }
    .ph-warn { margin:10px 12px 0; padding:8px 10px; border-radius:4px; background:rgba(255,164,0,.12); color:var(--wht); font:12px/1.5 var(--ui); }
  `;
  const COLORS = { pass: "#0cce6b", average: "#ffa400", fail: "#ff4e42", na: "#888" };
  const scoreColor = rating => `var(--ph-${rating}, ${COLORS[rating]})`;

  function gauge(ui, score, title, delta) {
    const NS = "http://www.w3.org/2000/svg";
    const g = ui.el("div", "ph-gauge");
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 120 120");
    const level = rating(score == null ? null : score / 100);
    const col = scoreColor(level);
    const bg = document.createElementNS(NS, "circle"); bg.setAttribute("cx", "60"); bg.setAttribute("cy", "60"); bg.setAttribute("r", "52");
    bg.setAttribute("fill", COLORS[level] + "22"); bg.setAttribute("stroke", COLORS[level] + "33"); bg.setAttribute("stroke-width", "10");
    const arc = document.createElementNS(NS, "circle"); arc.setAttribute("cx", "60"); arc.setAttribute("cy", "60"); arc.setAttribute("r", "52");
    arc.setAttribute("fill", "none"); arc.style.stroke = col; arc.setAttribute("stroke-width", "10"); arc.setAttribute("stroke-linecap", "round");
    const len = 2 * Math.PI * 52; arc.setAttribute("stroke-dasharray", ((score || 0) / 100 * len) + " " + len); arc.setAttribute("transform", "rotate(-90 60 60)");
    const tx = document.createElementNS(NS, "text"); tx.setAttribute("x", "60"); tx.setAttribute("y", "71"); tx.setAttribute("text-anchor", "middle");
    tx.setAttribute("font-size", "34"); tx.setAttribute("font-family", "system-ui,sans-serif"); tx.setAttribute("font-weight", "600"); tx.style.fill = col;
    tx.textContent = score == null ? "—" : String(score);
    svg.appendChild(bg); svg.appendChild(arc); svg.appendChild(tx);
    g.appendChild(svg); g.appendChild(ui.el("div", "t", title));
    if (delta) { const d = ui.el("div", "d", (delta > 0 ? "▲ +" : "▼ ") + delta); d.style.color = scoreColor(delta > 0 ? "pass" : "fail"); g.appendChild(d); }
    return g;
  }
  function icon(score) {
    const NS = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 12 12"); s.setAttribute("class", "ph-ic");
    const r = rating(score);
    let shape;
    if (r === "fail") { shape = document.createElementNS(NS, "path"); shape.setAttribute("d", "M6 1L11 11H1z"); }
    else if (r === "average") { shape = document.createElementNS(NS, "rect"); shape.setAttribute("x", "1.5"); shape.setAttribute("y", "1.5"); shape.setAttribute("width", "9"); shape.setAttribute("height", "9"); }
    else { shape = document.createElementNS(NS, "circle"); shape.setAttribute("cx", "6"); shape.setAttribute("cy", "6"); shape.setAttribute("r", "4.5"); }
    shape.style.fill = scoreColor(r);
    s.appendChild(shape);
    return s;
  }

  function createPanel(container, api) {
    const ui = api.ui;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "ph-wrap");
    container.appendChild(wrap);
    let lastReport = null, running = false;
    const selected = new Set(CATS.map((c) => c.id));
    const storeKey = () => "last:" + location.origin + location.pathname;

    async function runAfterReload(cats) {
      if (!cats.length) { api.toast("Select at least one category"); return; }
      const pending = { url: location.origin + location.pathname, at: Date.now(), cats };
      try {
        await api.storage.set("pending", pending);
        const saved = await api.storage.get("pending", null);
        if (saved?.at !== pending.at || saved?.url !== pending.url) throw new Error("Safari did not save the audit settings.");
        api.page.reload();
      } catch (error) { api.toast("Could not schedule an audit after reload: " + error.message); }
    }

    function startScreen() {
      wrap.textContent = "";
      const s = ui.el("div", "ph-start");
      const h = ui.el("div", "ph-h"); h.appendChild(ui.icon(ICON)); h.appendChild(document.createTextNode("Pharos — page audits"));
      s.appendChild(h);
      s.appendChild(ui.el("div", "ph-sub", "Checks performance, accessibility, best practices and SEO of this page, scores each category from 0 to 100 and lists the elements to fix. It runs here, on this device: for clean performance numbers use “Reload & analyze”."));
      const cats = ui.el("div", "ph-cats");
      CATS.forEach((c) => {
        const l = ui.el("label"); const cb = ui.el("input"); cb.type = "checkbox"; cb.checked = selected.has(c.id);
        cb.addEventListener("change", () => { if (cb.checked) selected.add(c.id); else selected.delete(c.id); });
        l.appendChild(cb); l.appendChild(document.createTextNode(c.title)); cats.appendChild(l);
      });
      s.appendChild(cats);
      s.appendChild(ui.el("div", "ph-sub", "Mode: " + (api.isMobile ? "mobile" : "desktop") + " thresholds · viewport " + innerWidth + "×" + innerHeight + " @" + (window.devicePixelRatio || 1) + "x"));
      const btns = ui.el("div", "ph-btns");
      const run = ui.el("button", "ph-btn", "Analyze page"); run.addEventListener("click", () => analyze());
      const reload = ui.el("button", "ph-btn sec", "Reload & analyze");
      reload.addEventListener("click", () => runAfterReload(Array.from(selected)));
      btns.appendChild(run); btns.appendChild(reload);
      s.appendChild(btns);
      if (lastReport) { const back = ui.button("‹ Back to the last report", () => render(lastReport)); s.appendChild(back); }
      wrap.appendChild(s);
    }

    async function analyze(cats) {
      if (running) return;
      running = true;
      const list = cats || Array.from(selected);
      if (!list.length) { api.toast("Select at least one category"); running = false; return; }
      wrap.textContent = "";
      const p = ui.el("div", "ph-progress");
      p.appendChild(ui.el("div", "", "Analyzing " + location.host + "…"));
      const bar = ui.el("div", "ph-bar"); const fill = ui.el("div"); fill.style.width = "2%"; bar.appendChild(fill); p.appendChild(bar);
      const step = ui.el("div", "ph-step"); p.appendChild(step);
      wrap.appendChild(p);
      let prev = null;
      try { prev = await api.storage.get(storeKey(), null); } catch (e) {}
      try {
        const rep = await runAudits(api, list, (label, frac) => { step.textContent = label; fill.style.width = Math.round(frac * 100) + "%"; });
        lastReport = rep;
        const summary = {}; Object.values(rep.categories).forEach((c) => { summary[c.id] = c.score; });
        api.storage.set(storeKey(), { at: rep.fetchTime, scores: summary });
        render(rep, prev);
        api.console.info("Pharos: " + Object.values(rep.categories).map((c) => c.title + " " + (c.score == null ? "—" : c.score)).join(" · "));
      } catch (e) {
        startScreen();
        wrap.prepend(ui.empty("Analysis failed: " + e.message));
      }
      running = false;
    }

    function render(rep, prev) {
      wrap.textContent = "";
      const top = ui.el("div", "ph-top");
      const sections = {};
      Object.values(rep.categories).forEach((c) => {
        const d = prev && prev.scores && prev.scores[c.id] != null && c.score != null ? c.score - prev.scores[c.id] : 0;
        const g = gauge(ui, c.score, c.title, d);
        g.addEventListener("click", () => sections[c.id] && sections[c.id].scrollIntoView({ behavior: "smooth", block: "start" }));
        top.appendChild(g);
      });
      wrap.appendChild(top);
      wrap.appendChild(ui.el("div", "ph-meta", new Date(rep.fetchTime).toLocaleString() + " · " + rep.mode + " · " + rep.viewport + " · " + (rep.duration / 1000).toFixed(1) + " s" + (prev && prev.at ? " · compared with " + new Date(prev.at).toLocaleString() : "")));
      const acts = ui.el("div", "ph-actions");
      acts.appendChild(ui.button("↻ Analyze again", () => analyze(Object.keys(rep.categories))));
      acts.appendChild(ui.button("Reload & analyze", () => runAfterReload(Object.keys(rep.categories))));
      acts.appendChild(ui.button("⬇ HTML report", () => ui.download("pharos-" + location.hostname + ".html", reportToHTML(rep), "text/html")));
      acts.appendChild(ui.button("⬇ JSON", () => ui.download("pharos-" + location.hostname + ".json", reportToJSON(rep), "application/json")));
      acts.appendChild(ui.button("Settings", () => startScreen()));
      wrap.appendChild(acts);
      if (rep.categories.performance && document.readyState !== "complete") wrap.appendChild(ui.el("div", "ph-warn", "The page had not finished loading when the analysis ran: some metrics may be missing."));

      Object.values(rep.categories).forEach((c) => {
        const sec = ui.el("div", "ph-cat"); sections[c.id] = sec;
        const h = ui.el("div", "ph-cat-h");
        const mini = ui.el("span"); mini.textContent = c.score == null ? "—" : c.score; mini.style.color = scoreColor(rating(c.score == null ? null : c.score / 100));
        h.appendChild(mini); h.appendChild(document.createTextNode(c.title));
        sec.appendChild(h);
        const auds = Object.values(rep.audits).filter((a) => a.cat === c.id);
        if (c.id === "performance") {
          const grid = ui.el("div", "ph-metrics");
          auds.filter((a) => a.group === "metric").forEach((a) => {
            const m = ui.el("div", "ph-metric"); m.style.borderLeftColor = scoreColor(rating(a.score));
            m.appendChild(ui.el("div", "n", a.title));
            const v = ui.el("div", "v", a.display || "—"); v.style.color = scoreColor(rating(a.score)); m.appendChild(v);
            m.title = a.desc + (a.note ? "\n" + a.note : "");
            grid.appendChild(m);
          });
          sec.appendChild(grid);
          sec.appendChild(ui.el("div", "ph-sub", "Values measured on this device during this page load. Scores follow Lighthouse's curves (" + rep.mode + "). Opportunities and diagnostics below do not change the score."));
        }
        const rest = auds.filter((a) => a.group !== "metric");
        const failed = rest.filter((a) => a.score != null && a.score < 0.9).sort((a, b) => (b.weight - a.weight) || (a.score - b.score));
        const passed = rest.filter((a) => a.score != null && a.score >= 0.9);
        const na = rest.filter((a) => a.score == null);
        const group = (title, list, open) => {
          if (!list.length) return;
          const gh = ui.el("div", "ph-group"); const arrow = ui.el("span", "", open ? "▼" : "▶");
          gh.appendChild(arrow); gh.appendChild(document.createTextNode(title + " (" + list.length + ")"));
          const box = ui.el("div", open ? "" : "ph-hidden");
          gh.addEventListener("click", () => { box.classList.toggle("ph-hidden"); arrow.textContent = box.classList.contains("ph-hidden") ? "▶" : "▼"; });
          list.forEach((a) => box.appendChild(auditRow(a)));
          sec.appendChild(gh); sec.appendChild(box);
        };
        if (c.id === "performance") {
          group("Opportunities & diagnostics", failed, true);
        } else group("Needs attention", failed, true);
        group("Passed audits", passed, false);
        group("Not applicable", na, false);
        wrap.appendChild(sec);
      });
    }

    function auditRow(a) {
      const row = ui.el("div", "ph-audit");
      const h = ui.el("div", "ph-ah");
      h.appendChild(icon(a.score));
      h.appendChild(ui.el("div", "ph-at", a.title));
      if (a.display) h.appendChild(ui.el("div", "ph-av", a.display));
      h.appendChild(ui.el("span", "ph-chev", "▶"));
      const b = ui.el("div", "ph-ab");
      b.appendChild(ui.el("div", "ph-desc", a.desc));
      if (a.note) b.appendChild(ui.el("div", "ph-note", a.note));
      (a.items || []).forEach((it) => {
        const r = ui.el("div", "ph-item");
        if (it.node) {
          const n = ui.el("span", "ph-node", describeNode(it.node) || "element");
          n.title = "Tap: show in Elements";
          n.addEventListener("mouseenter", () => api.page.highlight(it.node));
          n.addEventListener("mouseleave", () => api.page.unhighlight());
          n.addEventListener("click", (e) => { e.stopPropagation(); api.page.unhighlight(); api.page.reveal(it.node); });
          r.appendChild(n);
        }
        const x = ui.el("span", "x");
        if (it.url) { const u = ui.el("span", "ph-url", shortUrl(it.url)); u.title = it.url; x.appendChild(u); if (it.text) x.appendChild(document.createTextNode(" · ")); }
        if (it.text) x.appendChild(document.createTextNode(it.text));
        if (it.src) x.appendChild(document.createTextNode("  (" + it.src + ")"));
        r.appendChild(x);
        if (it.value != null && it.value >= 0) r.appendChild(ui.el("span", "k", it.raw ? String(it.value) : fmtKB(it.value)));
        b.appendChild(r);
      });
      h.addEventListener("click", () => { row.classList.toggle("open"); h.lastChild.textContent = row.classList.contains("open") ? "▼" : "▶"; });
      row.appendChild(h); row.appendChild(b);
      return row;
    }

    startScreen();
    // "Reload & analyze": the flag survives the reload in the plugin storage
    api.storage.get("pending", null).then((p) => {
      if (!p || p.url !== location.origin + location.pathname || Date.now() - p.at > 120000) return;
      api.storage.set("pending", null);
      wrap.textContent = "";
      wrap.appendChild(ui.el("div", "ph-progress", "Waiting for the page to finish loading…"));
      const go = () => setTimeout(() => analyze(p.cats), 3000);   // let LCP/CLS settle
      if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    });

    return {};
  }

  modules.MDT_PLUGINS.register({
    id: "pharos",
    title: "Pharos",
    icon: ICON,
    order: 50,
    description: "Lighthouse-style audits: performance, accessibility, best practices, SEO",
    mount: createPanel
  });

  // exposed for tests and for other plugins that want to reuse the audits
  modules.MDT_PHAROS = { audits: A, runAudits, logNormalScore, reportToHTML, reportToJSON };
})();

/**
 * MobiDevTools v4 — built-in plugin: React
 *
 * A React DevTools-style "Components" tab, built only on the public plugin API
 * (see PLUGINS.md) — it is also the reference example for plugin authors.
 *
 * How it works: React stores its fiber tree on DOM containers
 * (`__reactContainer$…` for createRoot, `_reactRootContainer` for legacy
 * render) and on every host node (`__reactFiber$…`, `__reactInternalInstance$…`
 * in React 16). Reading those expandos through Firefox's waived Xrays gives
 * the live tree — no hook has to be installed before React loads, so it works
 * on production sites and on pages that were open before MobiDevTools.
 *
 * Supports React 16 – 19, function & class components, memo, forwardRef,
 * context providers/consumers, Suspense, portals, multiple roots.
 *
 * Preact 10 apps are shown in the same tab: Preact keeps its virtual-DOM
 * tree on the render container (`__k`), with stable mangled field names
 * (__k children, __e DOM node, __c component, __H hooks).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M2 12a10 4 0 1 0 20 0a10 4 0 1 0 -20 0",
                "M7 3.34A10 4 60 1 0 17 20.66A10 4 60 1 0 7 3.34",
                "M17 3.34A10 4 120 1 0 7 20.66A10 4 120 1 0 17 3.34", "C12,12,1.6"];

  const CSS = `
    .rx-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .rx-tree { font-family:var(--mono); font-size:12px; padding:4px 0; }
    .rx-row { display:flex; align-items:center; gap:4px; white-space:nowrap; cursor:pointer; padding:${"var(--rx-pad, 1px)"} 6px; min-height:22px; -webkit-tap-highlight-color:transparent; }
    .rx-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
    .rx-row.sel { background:var(--glow-selected, #094771); }
    .rx-arrow { width:12px; flex-shrink:0; color:var(--dim); font-size:9px; text-align:center; }
    .rx-name { color:var(--glow-react, #61dafb); }
    .rx-row.k-class .rx-name { color:var(--grn); }
    .rx-row.k-host .rx-name { color:var(--glow-property, #9cdcfe); opacity:.75; }
    .rx-row.k-provider .rx-name, .rx-row.k-consumer .rx-name { color:var(--pur); }
    .rx-row.k-special .rx-name { color:var(--org); }
    .rx-key { color:var(--dim); font-size:11px; }
    .rx-key b { color:var(--glow-string, #ce9178); font-weight:normal; }
    .rx-badge { font:9px/14px var(--ui); background:var(--bg3, #4b5563); border-radius:3px; padding:0 4px; color:var(--wht, #ddd); }
    .rx-detail { padding:6px 10px 16px; }
    .rx-title { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-family:var(--mono); font-size:14px; color:var(--glow-react, #61dafb); padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
    .rx-actions { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .rx-sec { font:600 10px/1 var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:10px 0 4px; }
    .rx-prop { display:flex; align-items:flex-start; gap:6px; padding:1px 0; font-family:var(--mono); font-size:12px; }
    .rx-prop > .rx-k { color:var(--glow-property, #9cdcfe); flex-shrink:0; }
    .rx-prop > .rx-v { flex:1; min-width:0; }
    .rx-hookname { color:var(--pur); flex-shrink:0; }
    .rx-edit { color:var(--acc); cursor:pointer; font-size:11px; flex-shrink:0; padding:0 4px; }
    .rx-editbox { display:flex; gap:4px; margin:2px 0 4px; }
    .rx-editbox input { flex:1; }
    .rx-owner { color:var(--glow-react, #61dafb); cursor:pointer; font-family:var(--mono); font-size:12px; }
    .rx-src { color:var(--acc); cursor:pointer; text-decoration:underline; font-family:var(--mono); font-size:11px; }
    .rx-note { color:var(--dim); font:11px/1.5 var(--ui); padding:4px 0; }
    .rx-version { margin-left:auto; color:var(--dim); font:11px var(--ui); white-space:nowrap; }
  `;

  /* ── fiber helpers ─────────────────────────────────────────────── */
  const T = { Function: 0, Class: 1, Indeterminate: 2, HostRoot: 3, Portal: 4, Host: 5, Text: 6, Fragment: 7, Mode: 8,
              Consumer: 9, Provider: 10, ForwardRef: 11, Profiler: 12, Suspense: 13, Memo: 14, SimpleMemo: 15, Lazy: 16,
              IncompleteClass: 17, SuspenseList: 19, Offscreen: 22, HostHoistable: 26, HostSingleton: 27 };

  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }
  function nameOf(t) {
    if (!t) return "";
    if (typeof t === "string") return t;
    return safe(() => t.displayName || t.name || "", "");
  }
  function ctxName(c) { return safe(() => c.displayName || "Context", "Context"); }

  function describe(f) {
    const tag = safe(() => f.tag, -1), type = safe(() => f.type, null);
    switch (tag) {
      case T.Function: case T.Indeterminate: return { show: true, name: nameOf(type) || "Anonymous", kind: "function" };
      case T.SimpleMemo: return { show: true, name: nameOf(type) || "Anonymous", kind: "function", badges: ["Memo"] };
      case T.Class: case T.IncompleteClass: return { show: true, name: nameOf(type) || "Anonymous", kind: "class" };
      case T.ForwardRef: {
        const inner = safe(() => type.displayName, "") || nameOf(safe(() => type.render, null));
        return { show: true, name: inner || "Anonymous", kind: "function", badges: ["ForwardRef"] };
      }
      case T.Memo: {
        const inner = safe(() => type.displayName, "") || nameOf(safe(() => type.type, null)) || nameOf(safe(() => type.type.render, null));
        return { show: true, name: inner || "Anonymous", kind: "function", badges: ["Memo"], skipInnerType: safe(() => type.type, null) };
      }
      case T.Provider: {
        const ctx = safe(() => type._context, null) || type;
        return { show: true, name: ctxName(ctx) + ".Provider", kind: "provider" };
      }
      case T.Consumer: {
        const ctx = safe(() => type._context, null) || type;
        return { show: true, name: ctxName(ctx) + ".Consumer", kind: "consumer" };
      }
      case T.Suspense: return { show: true, name: "Suspense", kind: "special" };
      case T.SuspenseList: return { show: true, name: "SuspenseList", kind: "special" };
      case T.Profiler: return { show: true, name: "Profiler", kind: "special" };
      case T.Lazy: return { show: true, name: "Lazy", kind: "special" };
      case T.Portal: return { show: true, name: "Portal", kind: "special" };
      case T.Host: case T.HostHoistable: case T.HostSingleton: return { show: false, host: true, name: String(type), kind: "host" };
      default: return { show: false };
    }
  }

  function hostNodes(f, max) {
    const out = [];
    (function dfs(x, depth) {
      let n = 0;
      while (x && out.length < (max || 20) && n++ < 2000) {
        const tag = safe(() => x.tag, -1);
        if (tag === T.Host || tag === T.Text || tag === T.HostHoistable || tag === T.HostSingleton) out.push(safe(() => x.stateNode, null));
        else if (tag !== T.Portal && depth < 400) dfs(safe(() => x.child, null), depth + 1);
        x = safe(() => x.sibling, null);
      }
    })(safe(() => f.child, null), 0);
    if (!out.length) { const tag = safe(() => f.tag, -1); if (tag === T.Host) out.push(safe(() => f.stateNode, null)); }
    return out.filter(Boolean);
  }

  /* Hooks of a function component (memoizedState linked list) */
  function readHooks(f) {
    const hooks = [];
    let h = safe(() => f.memoizedState, null), i = 0;
    const isFn = [T.Function, T.ForwardRef, T.SimpleMemo, T.Indeterminate].indexOf(safe(() => f.tag, -1)) >= 0;
    if (!isFn) return hooks;
    while (h && i < 200) {
      const ms = safe(() => h.memoizedState, undefined);
      const q = safe(() => h.queue, null);
      let kind = "Hook", value = ms, dispatch = null;
      if (q && safe(() => typeof q.dispatch === "function", false)) {
        dispatch = safe(() => q.dispatch, null);
        const red = safe(() => q.lastRenderedReducer, null);
        // useState uses React's basicStateReducer: (s, a) => typeof a === "function" ? a(s) : a
        // Production builds minify its name, so recognise it by its body.
        const src = safe(() => Function.prototype.toString.call(red), "");
        const basic = nameOf(red) === "basicStateReducer" ||
          (/typeof\s*\w+\s*===?\s*["']function["']|["']function["']\s*===?\s*typeof/.test(src) && src.length < 160);
        kind = basic ? "State" : "Reducer";
      } else if (ms && typeof ms === "object" && safe(() => "tag" in ms && "create" in ms && ("deps" in ms || "inst" in ms || "destroy" in ms), false)) {
        const tg = safe(() => ms.tag, 0);
        kind = (tg & 4) ? "LayoutEffect" : (tg & 8) ? "Effect" : (tg & 2) ? "InsertionEffect" : "Effect";
        value = safe(() => ms.deps, null);
      } else if (Array.isArray(ms) || safe(() => Object.prototype.toString.call(ms) === "[object Array]", false)) {
        if (safe(() => ms.length === 2, false)) { kind = typeof safe(() => ms[0]) === "function" ? "Callback" : "Memo"; value = safe(() => ms[0]); }
      } else if (ms && typeof ms === "object" && safe(() => { const k = Object.keys(ms); return k.length === 1 && k[0] === "current"; }, false)) {
        kind = "Ref"; value = safe(() => ms.current);
      } else if (typeof ms === "string" && /^:r[\w]*:$|^«r\w*»$/.test(ms)) kind = "Id";
      hooks.push({ index: i, kind, value, dispatch });
      h = safe(() => h.next, null); i++;
    }
    return hooks;
  }

  function contextsOf(f) {
    const out = [];
    let c = safe(() => f.dependencies && f.dependencies.firstContext, null), i = 0;
    while (c && i++ < 50) {
      out.push({ name: ctxName(safe(() => c.context, null)), value: safe(() => c.memoizedValue, undefined) });
      c = safe(() => c.next, null);
    }
    return out;
  }

  /* ── Preact 10 ─────────────────────────────────────────────────── */
  function isVNode(v) { return safe(() => v && typeof v === "object" && "type" in v && "props" in v && ("__k" in v || "__e" in v), false); }
  function pName(type) {
    if (typeof type === "string") return type;
    return safe(() => type.displayName || type.name, "") || "Anonymous";
  }
  function pKind(vn) {
    const t = safe(() => vn.type, null);
    if (typeof t === "string") return "host";
    if (typeof t !== "function") return null;
    if (safe(() => t.prototype && typeof t.prototype.render === "function", false)) return "class";
    return "function";
  }
  function pChildren(vn) { const k = safe(() => vn.__k, null); return k ? safe(() => Array.from(k), []).filter(Boolean) : []; }
  function pHostNodes(vn, max) {
    const out = [];
    (function w(v, d) {
      if (!v || out.length >= (max || 20) || d > 400) return;
      if (typeof safe(() => v.type, null) === "string") { const e = safe(() => v.__e, null); if (e) out.push(e); return; }
      pChildren(v).forEach((c) => w(c, d + 1));
    })(vn, 0);
    return out;
  }
  function pHooks(vn) {
    const c = safe(() => vn.__c, null);
    const list = safe(() => Array.from(c.__H.__), []);
    return list.map((h, i) => {
      const v = safe(() => h.__);
      const args = safe(() => h.__H, undefined);
      if (safe(() => h.c && "__c" in h.c, false)) {
        const ctx = h.c;
        const prov = safe(() => c.context && c.context[ctx.__c], null);
        return { index: i, kind: "Context", value: prov ? safe(() => prov.props.value) : safe(() => ctx.__) };
      }
      if (safe(() => Array.isArray(v) && v.length === 2 && typeof v[1] === "function", false)) return { index: i, kind: "State", value: safe(() => v[0]), dispatch: safe(() => v[1], null) };
      if (args !== undefined) {
        if (typeof v === "function") return { index: i, kind: "Effect / Callback", value: args };
        if (v && typeof v === "object" && safe(() => { const k = Object.keys(v); return k.length === 1 && k[0] === "current"; }, false)) return { index: i, kind: "Ref", value: safe(() => v.current) };
        return { index: i, kind: "Memo", value: v };
      }
      if (typeof v === "string") return { index: i, kind: "Id", value: v };
      return { index: i, kind: "Hook", value: v };
    });
  }

  /* ── panel ─────────────────────────────────────────────────────── */
  function createPanel(container, api) {
    const ui = api.ui, W = api.page.window, unwrap = api.page.unwrap;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "rx-wrap");
    const tb = ui.toolbar();
    const pickBtn = ui.button("⌖ Pick", function () { pick(); });
    pickBtn.title = "Select a component by tapping it on the page";
    const refreshBtn = ui.button("↻", function () { rebuild(true); });
    refreshBtn.title = "Refresh tree";
    const search = ui.input("Search components", function (v) { filter = v.trim().toLowerCase(); renderTree(); });
    search.style.flex = "1";
    const hostLbl = ui.el("label", "mdt-net-preserve");
    const hostCb = ui.el("input"); hostCb.type = "checkbox";
    hostCb.addEventListener("change", function () { showHost = hostCb.checked; rebuild(true); });
    hostLbl.appendChild(hostCb); hostLbl.appendChild(document.createTextNode(" DOM"));
    const ver = ui.el("span", "rx-version");
    [pickBtn, refreshBtn, search, hostLbl, ver].forEach(function (n) { tb.appendChild(n); });
    wrap.appendChild(tb);
    const split = ui.split();
    wrap.appendChild(split.root);
    container.appendChild(wrap);
    const treeEl = ui.el("div", "rx-tree");
    split.left.appendChild(treeEl);
    const detail = ui.el("div", "rx-detail");
    split.right.appendChild(detail);

    let roots = [], selected = null, filter = "", showHost = false, timer = null, sig = "";
    const expanded = new Set(), collapsed = new Set();
    let lastSelState = null, lastSelProps = null;

    function findRoots() {
      const found = [];
      const seen = new Set();
      const add = function (fiberRoot) {
        if (!fiberRoot) return;
        const cont = safe(() => fiberRoot.containerInfo, null);
        const key = cont ? (cont) : fiberRoot;
        if (seen.has(key)) return;
        seen.add(key); found.push(fiberRoot);
      };
      const all = document.getElementsByTagName("*");
      let anyFiber = null;
      for (let i = 0; i < all.length && i < 20000; i++) {
        const w = unwrap(all[i]);
        let keys;
        try { keys = Object.keys(w); } catch (e) { continue; }
        for (let j = 0; j < keys.length; j++) {
          const k = keys[j];
          if (k.indexOf("__reactContainer$") === 0) add(safe(() => w[k].stateNode, null));
          else if (k === "_reactRootContainer") { const rc = safe(() => w[k], null); add(safe(() => rc._internalRoot, null) || rc); }
          else if (!anyFiber && (k.indexOf("__reactFiber$") === 0 || k.indexOf("__reactInternalInstance$") === 0)) anyFiber = safe(() => w[k], null);
        }
      }
      if (!found.length && anyFiber) {
        let f = anyFiber, n = 0;
        while (f && safe(() => f.tag, -1) !== T.HostRoot && n++ < 5000) f = safe(() => f.return, null);
        if (f) add(safe(() => f.stateNode, null));
      }
      return found;
    }
    function findPreactRoots() {
      const out = [];
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 20000; i++) {
        const w = unwrap(all[i]);
        let v = null;
        try { if (Object.prototype.hasOwnProperty.call(w, "__k")) v = w.__k; } catch (e) {}
        if (v && isVNode(v)) out.push({ vnode: v, container: all[i] });
      }
      return out;
    }
    function buildPreactTree(entry, idx) {
      const top = { name: "Preact root" + (idx ? " " + (idx + 1) : ""), kind: "root", preact: true, badges: [], key: null, fiber: entry.vnode, container: entry.container, children: [], path: "p" + idx, parent: null, depth: 0 };
      let budget = 20000;
      (function walk(vn, parent) {
        pChildren(vn).forEach(function (c) {
          if (budget-- <= 0) return;
          const kind = pKind(c);
          let target = parent;
          if (kind && (kind !== "host" || showHost)) {
            const node = { name: pName(safe(() => c.type, null)), kind: kind, preact: true, badges: [], fiber: c, key: safe(() => c.key, null), children: [], parent: parent, depth: parent.depth + 1 };
            if (/^Memo\(/.test(node.name)) node.badges.push("Memo");
            node.path = parent.path + "/" + node.name + (node.key != null ? "[" + node.key + "]" : "") + "#" + parent.children.length;
            parent.children.push(node);
            target = node;
          }
          walk(c, target);
        });
      })(entry.vnode, top);
      return top;
    }

    function buildTree(fiberRoot, idx) {
      const cur = safe(() => fiberRoot.current, null);
      const top = { name: "Root" + (idx ? " " + (idx + 1) : ""), kind: "root", badges: [], key: null, fiber: cur, children: [], path: "r" + idx, parent: null, depth: 0 };
      let budget = 20000;
      (function walk(f, parent, skipType) {
        let n = 0;
        while (f && budget-- > 0 && n++ < 10000) {
          const info = describe(f);
          let target = parent;
          const t = safe(() => f.type, null);
          const isSkippedInner = skipType && t === skipType;
          if ((info.show || (showHost && info.host)) && !isSkippedInner) {
            const node = { name: info.name, kind: info.kind, badges: info.badges || [], fiber: f, key: safe(() => f.key, null), children: [], parent: parent, depth: parent.depth + 1 };
            node.path = parent.path + "/" + node.name + (node.key != null ? "[" + node.key + "]" : "") + "#" + parent.children.length;
            parent.children.push(node);
            target = node;
          }
          const ch = safe(() => f.child, null);
          if (ch) walk(ch, target, info.skipInnerType || null);
          f = safe(() => f.sibling, null);
          skipType = null;
        }
      })(safe(() => cur.child, null), top, null);
      return top;
    }

    function signature(nodes) {
      let s = "";
      (function w(list) { list.forEach(function (n) { s += n.name + (n.key != null ? "=" + n.key : "") + "(" ; w(n.children); s += ")"; }); })(nodes);
      return s;
    }

    function rebuild(force) {
      if (!force && (document.hidden || detail.querySelector("input:focus, textarea:focus, [contenteditable=true]:focus"))) return;
      const fr = findRoots();
      const pr = findPreactRoots();
      hasPreact = pr.length > 0; hasReact = fr.length > 0;
      const trees = fr.map(buildTree).concat(pr.map(buildPreactTree));
      const s = signature(trees);
      const selPath = selected ? selected.path : null;
      roots = trees;
      if (!force && s === sig) { reselect(selPath, false); return; }
      sig = s;
      reselect(selPath, true);
      renderTree();
      if (!roots.length) {
        detail.textContent = "";
        detail.appendChild(ui.empty("No React or Preact app found on this page.\n\nReact 16–19 and Preact 10 roots are detected automatically."));
      }
      updateVersion();
    }
    function reselect(path, structural) {
      if (!path) { if (!selected && roots.length) select(firstComponent(), false); return; }
      const n = byPath(path);
      if (n) {
        const changed = n.preact ? true : safe(() => n.fiber.memoizedProps !== lastSelProps || n.fiber.memoizedState !== lastSelState, true);
        selected = n;
        if (changed) renderDetail();
      } else if (structural) { selected = null; renderDetail(); }
    }
    function byPath(p) {
      let hit = null;
      (function w(list) { list.forEach(function (n) { if (hit) return; if (n.path === p) hit = n; else w(n.children); }); })(roots);
      return hit;
    }
    function firstComponent() {
      let hit = null;
      (function w(list) { list.forEach(function (n) { if (!hit && n.kind !== "root") hit = n; if (!hit) w(n.children); }); })(roots);
      return hit;
    }
    let hasPreact = false, hasReact = false;
    function updateVersion() {
      const v = safe(() => W.React && W.React.version, "");
      const libs = [];
      if (hasReact) libs.push(v ? "React " + v : "React");
      if (hasPreact) libs.push("Preact");
      ver.textContent = roots.length ? libs.join(" + ") + " · " + roots.length + " root" + (roots.length > 1 ? "s" : "") : "";
    }

    function isOpen(n) {
      if (collapsed.has(n.path)) return false;
      if (expanded.has(n.path)) return true;
      return n.depth < 8;
    }
    function matches(n) { return !filter || n.name.toLowerCase().indexOf(filter) >= 0; }
    function subtreeMatches(n) { if (matches(n)) return true; return n.children.some(subtreeMatches); }

    function renderTree() {
      treeEl.textContent = "";
      const frag = document.createDocumentFragment();
      let count = 0;
      (function w(list) {
        list.forEach(function (n) {
          if (count > 4000) return;
          if (filter && !subtreeMatches(n)) return;
          count++;
          const row = ui.el("div", "rx-row k-" + n.kind + (selected === n ? " sel" : ""));
          row.style.paddingLeft = (6 + (n.depth) * 12) + "px";
          const open = filter ? true : isOpen(n);
          const arrow = ui.el("span", "rx-arrow", n.children.length ? (open ? "▼" : "▶") : "");
          row.appendChild(arrow);
          row.appendChild(ui.el("span", "rx-name", n.kind === "host" ? n.name : n.name));
          if (n.key != null) { const k = ui.el("span", "rx-key", " key="); k.appendChild(ui.el("b", "", JSON.stringify(String(n.key)))); row.appendChild(k); }
          n.badges.forEach(function (b) { row.appendChild(ui.el("span", "rx-badge", b)); });
          arrow.addEventListener("click", function (e) {
            e.stopPropagation();
            if (isOpen(n)) { collapsed.add(n.path); expanded.delete(n.path); } else { expanded.add(n.path); collapsed.delete(n.path); }
            renderTree();
          });
          row.addEventListener("click", function () { select(n, true); });
          row.addEventListener("mouseenter", function () { const hn = (n.preact ? pHostNodes(n.fiber, 1) : hostNodes(n.fiber, 1))[0]; if (hn) api.page.highlight(hn); });
          row.addEventListener("mouseleave", function () { api.page.unhighlight(); });
          n._row = row;
          frag.appendChild(row);
          if (open) w(n.children);
        });
      })(roots);
      treeEl.appendChild(frag);
      if (selected && selected._row) selected._row.scrollIntoView({ block: "nearest" });
    }

    function select(n, userAction) {
      selected = n;
      if (!n) { renderDetail(); return; }
      let p = n.parent;
      while (p) { if (!isOpen(p)) { expanded.add(p.path); collapsed.delete(p.path); } p = p.parent; }
      if (userAction !== false) renderTree();
      renderDetail();
    }

    function editBox(anchor, initial, onSave) {
      const box = ui.el("div", "rx-editbox");
      const inp = ui.input("JSON or text");
      inp.value = initial;
      const ok = ui.button("Set", function () { onSave(inp.value); box.remove(); });
      const cancel = ui.button("✕", function () { box.remove(); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { onSave(inp.value); box.remove(); } if (e.key === "Escape") box.remove(); });
      box.appendChild(inp); box.appendChild(ok); box.appendChild(cancel);
      anchor.after(box); inp.focus(); inp.select();
    }
    function toPageValue(text) {
      const t = String(text).trim();
      if (t === "undefined") return undefined;
      try { return W.JSON.parse(t); } catch (e) { return t; }
    }
    function initialText(v) {
      if (typeof v === "string") return JSON.stringify(v);
      if (v === undefined) return "undefined";
      try { return W.JSON.stringify(v); } catch (e) { return String(v); }
    }

    function propRow(parent, key, value, opts) {
      const r = ui.el("div", "rx-prop");
      if (opts && opts.hook) r.appendChild(ui.el("span", "rx-hookname", opts.hook));
      if (key !== null) r.appendChild(ui.el("span", "rx-k", key + ":"));
      const v = ui.el("div", "rx-v");
      v.appendChild(ui.inspect(value, {}));
      r.appendChild(v);
      if (opts && opts.onEdit && typeof value !== "function") {
        const e = ui.el("span", "rx-edit", "✎");
        e.title = "Edit value";
        e.addEventListener("click", function () { editBox(r, initialText(value), opts.onEdit); });
        r.appendChild(e);
      }
      parent.appendChild(r);
    }

    function renderDetail() {
      detail.textContent = "";
      const n = selected;
      if (!n) { detail.appendChild(ui.empty(roots.length ? "Select a component" : "No React app found on this page.")); return; }
      const f = n.fiber;
      if (n.preact) { renderPreactDetail(n); return; }
      lastSelProps = safe(() => f.memoizedProps, null);
      lastSelState = safe(() => f.memoizedState, null);
      const title = ui.el("div", "rx-title");
      title.appendChild(document.createTextNode(n.kind === "root" ? n.name : "<" + n.name + ">"));
      n.badges.forEach(function (b) { title.appendChild(ui.el("span", "rx-badge", b)); });
      if (n.kind === "class") title.appendChild(ui.el("span", "rx-badge", "class"));
      detail.appendChild(title);

      const actions = ui.el("div", "rx-actions");
      const hosts = hostNodes(f, 20);
      if (hosts.length) {
        actions.appendChild(ui.button("Inspect DOM", function () { api.page.reveal(hosts[0]); }));
        actions.appendChild(ui.button("Scroll into view", function () { try { (hosts[0]).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(hosts[0]); setTimeout(api.page.unhighlight, 1500); }));
      }
      actions.appendChild(ui.button("$r → console", function () { storeR(n); }));
      actions.appendChild(ui.button("↻", function () { renderDetail(); }));
      detail.appendChild(actions);

      if (n.kind === "root") {
        detail.appendChild(ui.el("div", "rx-note", "Container: " + safe(() => { const c = (f.stateNode.containerInfo); return "<" + c.localName + (c.id ? "#" + c.id : "") + ">"; }, "?")));
        return;
      }
      if (n.key != null) { detail.appendChild(ui.el("div", "rx-sec", "key")); propRow(detail, null, String(n.key)); }

      // props
      const props = safe(() => f.memoizedProps, null);
      detail.appendChild(ui.el("div", "rx-sec", "props"));
      const pkeys = props && typeof props === "object" ? safe(() => Object.keys(props), []) : [];
      if (!pkeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
      pkeys.forEach(function (k) { propRow(detail, k, safe(() => props[k])); });

      // class state
      if (n.kind === "class") {
        const inst = safe(() => f.stateNode, null);
        const st = safe(() => inst.state, null);
        detail.appendChild(ui.el("div", "rx-sec", "state"));
        const skeys = st && typeof st === "object" ? safe(() => Object.keys(st), []) : [];
        if (!skeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
        skeys.forEach(function (k) {
          propRow(detail, k, safe(() => st[k]), {
            onEdit: function (txt) {
              try { const o = new W.Object(); o[k] = toPageValue(txt); inst.setState(o); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 50); }
              catch (e) { api.console.error("setState failed: " + e.message); }
            }
          });
        });
      }

      // hooks
      const hooks = readHooks(f);
      if (hooks.length) {
        detail.appendChild(ui.el("div", "rx-sec", "hooks"));
        hooks.forEach(function (h) {
          propRow(detail, null, h.value, {
            hook: (h.index + 1) + " " + h.kind + ":",
            onEdit: h.dispatch ? function (txt) {
              try { h.dispatch.call(null, toPageValue(txt)); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 50); }
              catch (e) { api.console.error("dispatch failed: " + e.message); }
            } : null
          });
        });
        detail.appendChild(ui.el("div", "rx-note", "Custom hook names are not available without source maps; hooks are listed in call order."));
      }

      // context
      const ctx = contextsOf(f);
      if (ctx.length) {
        detail.appendChild(ui.el("div", "rx-sec", "context"));
        ctx.forEach(function (c) { propRow(detail, c.name, c.value); });
      }

      // rendered by
      detail.appendChild(ui.el("div", "rx-sec", "rendered by"));
      let p = n.parent, any = false;
      while (p && p.kind !== "root") {
        any = true;
        const o = ui.el("div", "rx-owner", p.name);
        const target = p;
        o.addEventListener("click", function () { select(target, true); });
        detail.appendChild(o);
        p = p.parent;
      }
      if (!any) detail.appendChild(ui.el("div", "rx-note", "Root"));

      // source (development builds)
      const src = safe(() => f._debugSource, null);
      if (src && safe(() => src.fileName, "")) {
        detail.appendChild(ui.el("div", "rx-sec", "source"));
        const s = ui.el("div", "rx-src", String(src.fileName) + ":" + src.lineNumber);
        s.title = "Source location recorded by React's development build";
        s.style.textDecoration = "none"; s.style.cursor = "default";
        detail.appendChild(s);
      }
    }

    /* Preact: props / state / hooks of a vnode */
    let lastPreactSnap = "";
    function renderPreactDetail(n) {
      const vn = n.fiber, comp = safe(() => vn.__c, null);
      const title = ui.el("div", "rx-title");
      title.appendChild(document.createTextNode(n.kind === "root" ? n.name : "<" + n.name + ">"));
      title.appendChild(ui.el("span", "rx-badge", "Preact"));
      if (n.kind === "class") title.appendChild(ui.el("span", "rx-badge", "class"));
      detail.appendChild(title);
      const actions = ui.el("div", "rx-actions");
      const hosts = pHostNodes(vn, 20);
      if (hosts.length) {
        actions.appendChild(ui.button("Inspect DOM", function () { api.page.reveal(hosts[0]); }));
        actions.appendChild(ui.button("Scroll into view", function () { try { (hosts[0]).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(hosts[0]); setTimeout(api.page.unhighlight, 1500); }));
      }
      if (n.kind !== "root") actions.appendChild(ui.button("$r → console", function () { storeR(n); }));
      actions.appendChild(ui.button("↻", function () { renderDetail(); }));
      detail.appendChild(actions);
      if (n.kind === "root") { detail.appendChild(ui.el("div", "rx-note", "Container: " + safe(() => { const c = (n.container); return "<" + c.localName + (c.id ? "#" + c.id : "") + ">"; }, "?"))); return; }
      if (n.key != null) { detail.appendChild(ui.el("div", "rx-sec", "key")); propRow(detail, null, String(n.key)); }
      const props = safe(() => vn.props, null);
      detail.appendChild(ui.el("div", "rx-sec", "props"));
      const pkeys = props ? safe(() => Object.keys(props), []).filter(function (k) { return k !== "children"; }) : [];
      if (!pkeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
      pkeys.forEach(function (k) { propRow(detail, k, safe(() => props[k])); });
      if (n.kind === "class" && comp) {
        const st = safe(() => comp.state, null);
        detail.appendChild(ui.el("div", "rx-sec", "state"));
        const skeys = st ? safe(() => Object.keys(st), []) : [];
        if (!skeys.length) detail.appendChild(ui.el("div", "rx-note", "(none)"));
        skeys.forEach(function (k) {
          propRow(detail, k, safe(() => st[k]), { onEdit: function (txt) {
            try { const o = new W.Object(); o[k] = toPageValue(txt); comp.setState(o); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 80); }
            catch (e) { api.console.error("setState failed: " + e.message); }
          } });
        });
      }
      const hooks = pHooks(vn);
      if (hooks.length) {
        detail.appendChild(ui.el("div", "rx-sec", "hooks"));
        hooks.forEach(function (h) {
          propRow(detail, null, h.value, { hook: (h.index + 1) + " " + h.kind + ":", onEdit: h.dispatch ? function (txt) {
            try { h.dispatch.call(null, toPageValue(txt)); api.toast("State updated"); setTimeout(function () { rebuild(true); }, 80); }
            catch (e) { api.console.error("dispatch failed: " + e.message); }
          } : null });
        });
      }
      detail.appendChild(ui.el("div", "rx-sec", "rendered by"));
      let p = n.parent, any = false;
      while (p && p.kind !== "root") { any = true; const o = ui.el("div", "rx-owner", p.name); const t = p; o.addEventListener("click", function () { select(t, true); }); detail.appendChild(o); p = p.parent; }
      if (!any) detail.appendChild(ui.el("div", "rx-note", "Root"));
    }

    function storeR(n) {
      if (n.preact) {
        try {
          const vn = n.fiber;
          let val = safe(() => vn.__c, null);
          if (n.kind !== "class") { val = new W.Object(); val.props = vn.props; const arr = new W.Array(); pHooks(vn).forEach(function (h) { arr.push(h.value); }); val.hooks = arr; val.type = vn.type; }
          W.$r = val; api.console.log("$r =", unwrap(val)); api.toast("$r is now available in the console");
        } catch (e) { api.console.error("Could not set $r: " + e.message); }
        return;
      }
      try {
        const f = n.fiber;
        let val;
        if (n.kind === "class") val = f.stateNode;
        else {
          val = new W.Object();
          val.props = f.memoizedProps;
          const arr = new W.Array();
          readHooks(f).forEach(function (h) { arr.push(h.value); });
          val.hooks = arr;
          val.type = f.type;
        }
        W.$r = val;
        api.console.log("$r =", unwrap(val));
        api.toast("$r is now available in the console");
      } catch (e) { api.console.error("Could not set $r: " + e.message); }
    }

    function fiberFromNode(node) {
      let el = node ? unwrap(node) : null, n = 0;
      while (el && n++ < 200) {
        let keys = [];
        try { keys = Object.keys(el); } catch (e) {}
        for (let i = 0; i < keys.length; i++) {
          if (keys[i].indexOf("__reactFiber$") === 0 || keys[i].indexOf("__reactInternalInstance$") === 0) return safe(() => el[keys[i]], null);
        }
        el = safe(() => el.parentNode, null);
      }
      return null;
    }
    function nodeForFiber(f) {
      // climb to the nearest shown component, then find it in the tree
      let x = f, guard = 0;
      while (x && guard++ < 5000) {
        let hit = null;
        (function w(list) { list.forEach(function (n) { if (hit) return; if (n.fiber === x || safe(() => n.fiber.alternate === x, false)) hit = n; else w(n.children); }); })(roots);
        if (hit) return hit;
        x = safe(() => x.return, null);
      }
      return null;
    }
    function preactFromDom(node) {
      const x = (node);
      let best = null, bestDepth = -1;
      (function w(list) {
        list.forEach(function (n) {
          if (n.preact && n.kind !== "root" && n.depth > bestDepth) {
            const hs = pHostNodes(n.fiber, 50);
            if (hs.some(function (h) { const xh = (h); return xh === x || safe(() => xh.contains(x), false); })) { best = n; bestDepth = n.depth; }
          }
          w(n.children);
        });
      })(roots);
      return best;
    }
    function selectFromDom(node) {
      const f = fiberFromNode(node);
      if (!f) {
        rebuild(true);
        const pn = hasPreact ? preactFromDom(node) : null;
        if (pn) { select(pn, true); return; }
        api.toast("No React or Preact component for this element"); return;
      }
      rebuild(true);
      const n = nodeForFiber(f);
      if (n) select(n, true);
    }
    function pick() {
      api.page.pick().then(function (node) { if (node) selectFromDom(node); });
    }

    let visible = false;
    return {
      onShow: function () {
        visible = true;
        rebuild(true);
        clearInterval(timer);
        timer = setInterval(function () { if (visible) rebuild(false); }, 1700);
      },
      onHide: function () { visible = false; clearInterval(timer); api.page.unhighlight(); },
      onNavigate: function () { sig = ""; selected = null; if (visible) setTimeout(function () { rebuild(true); }, 300); },
      onElementSelected: function (node) { if (visible) selectFromDom(node); },
      dispose: function () { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "react",
    title: "React",
    icon: ICON,
    order: 60,
    detect: function () {
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 3000; i++) {
        let w; try { w = (all[i]); } catch (e) { continue; }
        let keys; try { keys = Object.keys(w); } catch (e) { continue; }
        for (let j = 0; j < keys.length; j++) { const k = keys[j]; if (k.indexOf("__react") === 0 || k === "_reactRootContainer" || (k === "__k" && w.__k && typeof w.__k === "object")) return true; }
      }
      return false;
    },
    description: "React components: props, state, hooks, context",
    mount: createPanel
  });
})();

/**
 * MobiDevTools v4 — built-in plugin: Vue
 *
 * A Vue Devtools-style "Components" tab built only on the public plugin API.
 *
 * Vue 3: apps are found through the `__vue_app__` expando that `app.mount()`
 *        leaves on the container (present in production builds too) and the
 *        root instance through `container._vnode.component`. The tree is the
 *        live vnode/subTree graph, so no devtools hook has to be installed
 *        before Vue loads.
 * Vue 2: every root element carries `__vue__` (the vm); children come from
 *        `vm.$children`.
 *
 * Shows props, setup state, data, computed, inject/provide, attrs, refs,
 * Pinia stores, Vuex and the router; setup state and data are editable live.
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M2 3.5h4.2L12 13.4l5.8-9.9H22L12 20.8z", "M6.6 3.5L12 12.7l5.4-9.2"];

  const CSS = `
    .vx-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .vx-tree { font-family:var(--mono); font-size:12px; padding:4px 0; }
    .vx-row { display:flex; align-items:center; gap:4px; white-space:nowrap; cursor:pointer; padding:1px 6px; min-height:22px; -webkit-tap-highlight-color:transparent; }
    .vx-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
    .vx-row.sel { background:var(--glow-selected, #0f4d3a); }
    .vx-arrow { width:12px; flex-shrink:0; color:var(--dim); font-size:9px; text-align:center; }
    .vx-name { color:var(--glow-vue, #42b883); }
    .vx-row.k-app .vx-name { color:var(--org); }
    .vx-key { color:var(--dim); font-size:11px; }
    .vx-key b { color:var(--glow-string, #ce9178); font-weight:normal; }
    .vx-badge { font:9px/14px var(--ui); background:var(--bg3, #35495e); color:var(--wht, #ddd); border-radius:3px; padding:0 4px; }
    .vx-detail { padding:6px 10px 16px; }
    .vx-title { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-family:var(--mono); font-size:14px; color:var(--glow-vue, #42b883); padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
    .vx-actions { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .vx-sec { font:600 10px/1 var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:10px 0 4px; }
    .vx-prop { display:flex; align-items:flex-start; gap:6px; padding:1px 0; font-family:var(--mono); font-size:12px; }
    .vx-prop > .vx-k { color:var(--glow-property, #9cdcfe); flex-shrink:0; }
    .vx-prop > .vx-v { flex:1; min-width:0; }
    .vx-edit { color:var(--acc); cursor:pointer; font-size:11px; flex-shrink:0; padding:0 4px; }
    .vx-editbox { display:flex; gap:4px; margin:2px 0 4px; }
    .vx-editbox input { flex:1; }
    .vx-note { color:var(--dim); font:11px/1.5 var(--ui); padding:4px 0; }
    .vx-version { margin-left:auto; color:var(--dim); font:11px var(--ui); white-space:nowrap; }
    .vx-owner { color:var(--glow-vue, #42b883); cursor:pointer; font-family:var(--mono); font-size:12px; }
  `;

  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }
  function keysOf(o) { return o && typeof o === "object" ? safe(() => Object.keys(o), []) : []; }

  /* ── Vue 3 ─────────────────────────────────────────────────────── */
  function v3Name(inst) {
    const t = safe(() => inst.type, null) || {};
    let n = safe(() => t.name || t.__name || t.displayName, "");
    if (!n) { const f = safe(() => t.__file, ""); if (f) n = String(f).split("/").pop().replace(/\.vue$/, ""); }
    if (!n && safe(() => inst.parent, null) === null) n = "Root";
    return n || "Anonymous";
  }
  function v3Children(inst) {
    const out = [];
    (function walk(vn, depth) {
      if (!vn || depth > 300 || out.length > 2000) return;
      const comp = safe(() => vn.component, null);
      if (comp) { out.push(comp); return; }
      const susp = safe(() => vn.suspense, null);
      if (susp) { walk(safe(() => susp.activeBranch, null), depth + 1); return; }
      const ch = safe(() => vn.children, null);
      if (ch && typeof ch === "object" && safe(() => typeof ch.length === "number", false)) {
        for (let i = 0; i < ch.length; i++) { const c = safe(() => ch[i], null); if (c && typeof c === "object") walk(c, depth + 1); }
      }
    })(safe(() => inst.subTree, null), 0);
    return out;
  }
  function v3Elements(inst) {
    const els = [];
    (function walk(vn, depth) {
      if (!vn || depth > 200 || els.length > 20) return;
      const comp = safe(() => vn.component, null);
      if (comp) { walk(safe(() => comp.subTree, null), depth + 1); return; }
      const el = safe(() => vn.el, null);
      if (el && safe(() => (el).nodeType === 1, false)) { els.push(el); return; }
      const ch = safe(() => vn.children, null);
      if (ch && typeof ch === "object" && safe(() => typeof ch.length === "number", false)) for (let i = 0; i < ch.length; i++) walk(safe(() => ch[i], null), depth + 1);
    })(safe(() => inst.subTree, null), 0);
    return els;
  }

  /* ── Vue 2 ─────────────────────────────────────────────────────── */
  function v2Name(vm) {
    const o = safe(() => vm.$options, {}) || {};
    let n = safe(() => o.name || o._componentTag, "");
    if (!n && safe(() => vm.$root === vm, false)) n = "Root";
    return n || "Anonymous";
  }

  /* ── panel ─────────────────────────────────────────────────────── */
  function createPanel(container, api) {
    const ui = api.ui, W = api.page.window, unwrap = api.page.unwrap;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "vx-wrap");
    const tb = ui.toolbar();
    const pickBtn = ui.button("⌖ Pick", function () { pick(); }); pickBtn.title = "Select a component by tapping it on the page";
    const refreshBtn = ui.button("↻", function () { rebuild(true); });
    const search = ui.input("Search components", function (v) { filter = v.trim().toLowerCase(); renderTree(); });
    search.style.flex = "1";
    const ver = ui.el("span", "vx-version");
    [pickBtn, refreshBtn, search, ver].forEach(function (n) { tb.appendChild(n); });
    wrap.appendChild(tb);
    const split = ui.split(); wrap.appendChild(split.root);
    container.appendChild(wrap);
    const treeEl = ui.el("div", "vx-tree"); split.left.appendChild(treeEl);
    const detail = ui.el("div", "vx-detail"); split.right.appendChild(detail);

    let apps = [], selected = null, filter = "", timer = null, sig = "", visible = false;
    const collapsed = new Set();

    function findApps() {
      const found = []; const seenEl = new Set();
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 20000; i++) {
        const raw = all[i];
        const w = unwrap(raw);
        const app = safe(() => w.__vue_app__, null);
        if (app && !seenEl.has(raw)) {
          seenEl.add(raw);
          const inst = safe(() => app._instance, null) || safe(() => w._vnode.component, null);
          if (inst) found.push({ v: 3, app: app, inst: inst, container: raw });
          continue;
        }
        const vm = safe(() => w.__vue__, null);
        if (vm) {
          const root = safe(() => vm.$root, null) || vm;
          const rootEl = safe(() => (root.$el), null);
          if (!found.some(function (f) { return f.v === 2 && (f.rootEl === rootEl || f.inst === root); })) found.push({ v: 2, inst: root, container: raw, rootEl: rootEl });
        }
      }
      return found;
    }

    function buildTree(entry, idx) {
      let budget = 20000;
      const top = { name: (entry.v === 3 ? "Vue app" : "Vue 2 app") + (idx ? " " + (idx + 1) : ""), kind: "app", entry: entry, children: [], depth: 0, parent: null, path: "a" + idx, inst: null, badges: [] };
      (function walk(inst, parent) {
        if (!inst || budget-- <= 0) return;
        const node = { name: entry.v === 3 ? v3Name(inst) : v2Name(inst), kind: "comp", v: entry.v, inst: inst, children: [], depth: parent.depth + 1, parent: parent, badges: [] };
        node.key = entry.v === 3 ? safe(() => inst.vnode.key, null) : safe(() => inst.$vnode && inst.$vnode.key, null);
        if (entry.v === 3 && safe(() => inst.type.__isKeepAlive, false)) node.badges.push("KeepAlive");
        node.path = parent.path + "/" + node.name + (node.key != null ? "[" + node.key + "]" : "") + "#" + parent.children.length;
        parent.children.push(node);
        const kids = entry.v === 3 ? v3Children(inst) : safe(() => Array.from(inst.$children), []);
        kids.forEach(function (k) { walk(k, node); });
      })(entry.inst, top);
      return top;
    }

    function signature(list) {
      let s = "";
      (function w(l) { l.forEach(function (n) { s += n.name + (n.key != null ? "=" + n.key : "") + "("; w(n.children); s += ")"; }); })(list);
      return s;
    }
    function rebuild(force) {
      if (!force && (document.hidden || detail.querySelector("input:focus, textarea:focus, [contenteditable=true]:focus"))) return;
      const found = findApps();
      const trees = found.map(buildTree);
      const s = signature(trees);
      const selPath = selected ? selected.path : null;
      apps = trees;
      if (!force && s === sig) {
        if (selPath) { const n = byPath(selPath); if (n) { selected = n; if (isVisibleDetail()) renderDetail(true); } }
        return;
      }
      sig = s;
      selected = selPath ? byPath(selPath) : null;
      if (!selected) selected = firstComp();
      renderTree(); renderDetail(false);
      const vs = [];
      found.forEach(function (f) { const v = f.v === 3 ? safe(() => f.app.version, "3") : safe(() => W.Vue.version, "2"); if (vs.indexOf(v) < 0) vs.push(v); });
      ver.textContent = found.length ? "Vue " + vs.join(", ") + " · " + found.length + " app" + (found.length > 1 ? "s" : "") : "";
    }
    function isVisibleDetail() { return detail.isConnected; }
    function byPath(p) { let hit = null; (function w(l) { l.forEach(function (n) { if (!hit) { if (n.path === p) hit = n; else w(n.children); } }); })(apps); return hit; }
    function firstComp() { let hit = null; (function w(l) { l.forEach(function (n) { if (!hit && n.kind === "comp") hit = n; if (!hit) w(n.children); }); })(apps); return hit; }
    function matches(n) { return !filter || n.name.toLowerCase().indexOf(filter) >= 0; }
    function subMatch(n) { return matches(n) || n.children.some(subMatch); }

    function elementsOf(n) {
      if (!n.inst) return [];
      if (n.v === 3) return v3Elements(n.inst);
      const el = safe(() => n.inst.$el, null);
      return el && safe(() => (el).nodeType === 1, false) ? [el] : [];
    }

    function renderTree() {
      treeEl.textContent = "";
      const frag = document.createDocumentFragment();
      let count = 0;
      (function w(list) {
        list.forEach(function (n) {
          if (count > 4000 || (filter && !subMatch(n))) return;
          count++;
          const row = ui.el("div", "vx-row k-" + n.kind + (selected === n ? " sel" : ""));
          row.style.paddingLeft = (6 + n.depth * 12) + "px";
          const open = filter ? true : !collapsed.has(n.path);
          const arrow = ui.el("span", "vx-arrow", n.children.length ? (open ? "▼" : "▶") : "");
          row.appendChild(arrow);
          row.appendChild(ui.el("span", "vx-name", n.kind === "app" ? n.name : "<" + n.name + ">"));
          if (n.key != null) { const k = ui.el("span", "vx-key", " key="); k.appendChild(ui.el("b", "", JSON.stringify(String(n.key)))); row.appendChild(k); }
          n.badges.forEach(function (b) { row.appendChild(ui.el("span", "vx-badge", b)); });
          arrow.addEventListener("click", function (e) { e.stopPropagation(); if (collapsed.has(n.path)) collapsed.delete(n.path); else collapsed.add(n.path); renderTree(); });
          row.addEventListener("click", function () { selected = n; renderTree(); renderDetail(false); });
          row.addEventListener("mouseenter", function () { const e = elementsOf(n)[0]; if (e) api.page.highlight(e); });
          row.addEventListener("mouseleave", function () { api.page.unhighlight(); });
          n._row = row;
          frag.appendChild(row);
          if (open) w(n.children);
        });
      })(apps);
      treeEl.appendChild(frag);
      if (selected && selected._row) selected._row.scrollIntoView({ block: "nearest" });
    }

    function toPageValue(text) {
      const t = String(text).trim();
      if (t === "undefined") return undefined;
      try { return W.JSON.parse(t); } catch (e) { return t; }
    }
    function initialText(v) {
      if (typeof v === "string") return JSON.stringify(v);
      if (v === undefined) return "undefined";
      try { return W.JSON.stringify(v); } catch (e) { return String(v); }
    }
    function row(parent, key, value, onEdit) {
      const r = ui.el("div", "vx-prop");
      r.appendChild(ui.el("span", "vx-k", key + ":"));
      const v = ui.el("div", "vx-v");
      v.appendChild(ui.inspect(value, {}));
      r.appendChild(v);
      if (onEdit && typeof value !== "function") {
        const e = ui.el("span", "vx-edit", "✎"); e.title = "Edit value";
        e.addEventListener("click", function () {
          const box = ui.el("div", "vx-editbox");
          const inp = ui.input("JSON or text"); inp.value = initialText(value);
          const save = function () { try { onEdit(toPageValue(inp.value)); api.toast("Updated"); } catch (err) { api.console.error("Edit failed: " + err.message); } box.remove(); setTimeout(function () { renderDetail(false); }, 60); };
          inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") save(); if (ev.key === "Escape") box.remove(); });
          box.appendChild(inp); box.appendChild(ui.button("Set", save)); box.appendChild(ui.button("✕", function () { box.remove(); }));
          r.after(box); inp.focus(); inp.select();
        });
        r.appendChild(e);
      }
      parent.appendChild(r);
    }
    function section(title, obj, editFn, filterFn) {
      const keys = keysOf(obj).filter(function (k) { return !/^(__|_v_|\$)/.test(k) && (!filterFn || filterFn(k)); });
      if (!keys.length) return;
      detail.appendChild(ui.el("div", "vx-sec", title));
      keys.forEach(function (k) { row(detail, k, safe(() => obj[k]), editFn ? function (v) { editFn(k, v); } : null); });
    }

    let lastSnapshot = "";
    function renderDetail(onlyIfChanged) {
      const n = selected;
      if (onlyIfChanged) {
        // cheap change detection: re-render only if displayed values changed
        const snap = n ? snapshot(n) : "";
        if (snap === lastSnapshot) return;
        lastSnapshot = snap;
      }
      detail.textContent = "";
      if (!n) { detail.appendChild(ui.empty(apps.length ? "Select a component" : "No Vue app found on this page.\n\nVue 2 and Vue 3 apps are detected automatically.")); return; }
      lastSnapshot = snapshot(n);
      const title = ui.el("div", "vx-title");
      title.appendChild(document.createTextNode(n.kind === "app" ? n.name : "<" + n.name + ">"));
      if (n.v) title.appendChild(ui.el("span", "vx-badge", "Vue " + n.v));
      detail.appendChild(title);
      const actions = ui.el("div", "vx-actions");
      const els = elementsOf(n);
      if (els.length) {
        actions.appendChild(ui.button("Inspect DOM", function () { api.page.reveal(els[0]); }));
        actions.appendChild(ui.button("Scroll into view", function () { try { (els[0]).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(els[0]); setTimeout(api.page.unhighlight, 1500); }));
      }
      if (n.inst) actions.appendChild(ui.button("$vm → console", function () {
        try { W.$vm = n.v === 3 ? n.inst.proxy : n.inst; api.console.log("$vm =", unwrap(W.$vm)); api.toast("$vm is now available in the console"); } catch (e) { api.console.error(e.message); }
      }));
      actions.appendChild(ui.button("↻", function () { renderDetail(false); }));
      detail.appendChild(actions);

      if (n.kind === "app") { appDetails(n.entry); return; }
      const inst = n.inst;
      if (n.v === 3) {
        if (n.key != null) { detail.appendChild(ui.el("div", "vx-sec", "key")); row(detail, "key", n.key); }
        section("props", safe(() => inst.props, null));
        section("setup", safe(() => inst.setupState, null), function (k, v) { inst.setupState[k] = v; });
        section("data", safe(() => inst.data, null), function (k, v) { inst.data[k] = v; });
        const comp = safe(() => inst.type.computed, null);
        if (comp) {
          const ck = keysOf(comp);
          if (ck.length) { detail.appendChild(ui.el("div", "vx-sec", "computed")); ck.forEach(function (k) { row(detail, k, safe(() => inst.proxy[k])); }); }
        }
        const inj = safe(() => inst.type.inject, null);
        if (inj) {
          const ik = Array.isArray(inj) || safe(() => typeof inj.length === "number", false) ? Array.from(inj) : keysOf(inj);
          if (ik.length) { detail.appendChild(ui.el("div", "vx-sec", "injected")); ik.forEach(function (k) { row(detail, k, safe(() => inst.proxy[k])); }); }
        }
        const prov = safe(() => inst.provides, null), parentProv = safe(() => inst.parent ? inst.parent.provides : (inst.appContext && inst.appContext.provides), null);
        if (prov && prov !== parentProv) {
          const pk = safe(() => Object.getOwnPropertyNames(prov), []).concat(safe(() => Object.getOwnPropertySymbols(prov).map(String), []));
          if (pk.length) { detail.appendChild(ui.el("div", "vx-sec", "provided")); pk.forEach(function (k) { row(detail, k, safe(() => prov[k])); }); }
        }
        section("attrs", safe(() => inst.attrs, null));
        section("refs", safe(() => inst.refs, null));
        const emits = safe(() => inst.type.emits, null);
        if (emits) { detail.appendChild(ui.el("div", "vx-sec", "emits")); row(detail, "emits", emits); }
        const file = safe(() => inst.type.__file, "");
        if (file) { detail.appendChild(ui.el("div", "vx-sec", "file")); detail.appendChild(ui.el("div", "vx-note", file)); }
      } else {
        section("props", safe(() => inst._props, null));
        section("data", safe(() => inst._data, null), function (k, v) { inst[k] = v; });
        const comp = safe(() => inst.$options.computed, null);
        if (comp) { const ck = keysOf(comp); if (ck.length) { detail.appendChild(ui.el("div", "vx-sec", "computed")); ck.forEach(function (k) { row(detail, k, safe(() => inst[k])); }); } }
        section("attrs", safe(() => inst.$attrs, null));
        if (safe(() => inst.$root === inst, false)) appDetails({ v: 2, inst: inst });
      }
      // parent chain
      detail.appendChild(ui.el("div", "vx-sec", "parents"));
      let p = n.parent, any = false;
      while (p && p.kind !== "app") {
        any = true;
        const o = ui.el("div", "vx-owner", "<" + p.name + ">");
        const target = p;
        o.addEventListener("click", function () { selected = target; renderTree(); renderDetail(false); });
        detail.appendChild(o);
        p = p.parent;
      }
      if (!any) detail.appendChild(ui.el("div", "vx-note", "App root"));
    }

    function appDetails(entry) {
      if (entry.v === 3) {
        const gp = safe(() => entry.app.config.globalProperties, null);
        const pinia = safe(() => gp.$pinia, null);
        if (pinia) {
          const storesMap = safe(() => pinia._s, null);
          detail.appendChild(ui.el("div", "vx-sec", "pinia stores"));
          let any = false;
          safe(() => { const it = storesMap.keys(); let r; while (!(r = it.next()).done) {
            any = true;
            const id = r.value;
            const stateObj = safe(() => pinia.state.value[id], null);
            row(detail, String(id), stateObj);
            keysOf(stateObj).forEach(function (k) { row(detail, "  " + id + "." + k, safe(() => stateObj[k]), function (v) { stateObj[k] = v; }); });
          } });
          if (!any) detail.appendChild(ui.el("div", "vx-note", "(no store used yet)"));
        }
        const router = safe(() => gp.$router, null);
        if (router) {
          const cur = safe(() => router.currentRoute.value, null);
          detail.appendChild(ui.el("div", "vx-sec", "router"));
          ["path", "name", "params", "query", "hash", "fullPath"].forEach(function (k) { row(detail, k, safe(() => cur[k])); });
          row(detail, "routes", safe(() => router.getRoutes(), null));
        }
        detail.appendChild(ui.el("div", "vx-sec", "app"));
        row(detail, "version", safe(() => entry.app.version, ""));
        row(detail, "config", safe(() => entry.app.config, null));
        row(detail, "globalProperties", gp);
      } else {
        const vm = entry.inst;
        const store = safe(() => vm.$store, null);
        if (store) {
          detail.appendChild(ui.el("div", "vx-sec", "vuex"));
          row(detail, "state", safe(() => store.state, null));
          row(detail, "getters", safe(() => store.getters, null));
        }
        const route = safe(() => vm.$route, null);
        if (route) { detail.appendChild(ui.el("div", "vx-sec", "router")); ["path", "name", "params", "query", "fullPath"].forEach(function (k) { row(detail, k, safe(() => route[k])); }); }
      }
    }

    function snapshot(n) {
      if (!n.inst) return "app";
      try {
        const parts = [];
        const add = function (o) { keysOf(o).forEach(function (k) { if (/^(__|_v_)/.test(k)) return; let v = safe(() => o[k]); if (typeof v === "object" && v) v = safe(() => W.JSON.stringify(v), "obj"); parts.push(k + "=" + String(v).slice(0, 200)); }); };
        if (n.v === 3) { add(safe(() => n.inst.props)); add(safe(() => n.inst.setupState)); add(safe(() => n.inst.data)); }
        else { add(safe(() => n.inst._props)); add(safe(() => n.inst._data)); }
        return parts.join("|");
      } catch (e) { return String(Math.random()); }
    }

    /* DOM → component: the deepest component whose rendered elements contain the node */
    function selectFromDom(node) {
      rebuild(true);
      const x = (node);
      let best = null, bestDepth = -1;
      (function w(list) {
        list.forEach(function (n) {
          if (n.kind === "comp") {
            const els = elementsOf(n);
            if (els.some(function (e) { const xe = (e); return xe === x || safe(() => xe.contains(x), false); }) && n.depth > bestDepth) { best = n; bestDepth = n.depth; }
          }
          w(n.children);
        });
      })(apps);
      if (!best) { api.toast("No Vue component for this element"); return; }
      selected = best;
      let p = best.parent; while (p) { collapsed.delete(p.path); p = p.parent; }
      renderTree(); renderDetail(false);
    }
    function pick() { api.page.pick().then(function (node) { if (node) selectFromDom(node); }); }

    return {
      onShow: function () { visible = true; rebuild(true); clearInterval(timer); timer = setInterval(function () { if (visible) rebuild(false); }, 1700); },
      onHide: function () { visible = false; clearInterval(timer); api.page.unhighlight(); },
      onNavigate: function () { sig = ""; selected = null; if (visible) setTimeout(function () { rebuild(true); }, 300); },
      onElementSelected: function (node) { if (visible) selectFromDom(node); },
      dispose: function () { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "vue",
    title: "Vue",
    icon: ICON,
    order: 61,
    detect: function () {
      if (document.querySelector("[data-v-app], [data-server-rendered]")) return true;
      const all = document.getElementsByTagName("*");
      for (let i = 0; i < all.length && i < 3000; i++) {
        let w; try { w = (all[i]); } catch (e) { continue; }
        try { if (w.__vue_app__ || w.__vue__ || w.__vnode) return true; } catch (e) {}
      }
      return false;
    },
    description: "Vue 2 & 3 components: props, setup, data, computed, Pinia, Vuex, router",
    mount: createPanel
  });
})();

/**
 * MobiDevTools v4 — built-in plugin: Angular
 *
 * Component tree of Angular (Ivy, v9+) applications.
 *
 * Development builds expose Angular's debugging API on window.ng
 * (getComponent, getDirectiveMetadata, getListeners, getDirectives,
 * applyChanges, isSignal…): the tab then shows each component's
 * properties and signals (editable live), inputs, outputs, host directives
 * and event listeners. Production builds remove that API: the tab still
 * shows the component tree, built from the component host elements.
 *
 * Built only on the public plugin API (see PLUGINS.md).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M12 2L3 5.5l1.4 12L12 22l7.6-4.5L21 5.5z", "M12 5.5L7 17h2l1-2.6h4L15 17h2z", "M10.7 12.6L12 9.3l1.3 3.3z"];
  const CSS = `
    .ng-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .ng-tree { font:12px var(--mono); padding:4px 0; }
    .ng-row { display:flex; align-items:center; gap:4px; white-space:nowrap; cursor:pointer; padding:1px 6px; min-height:var(--touch-sm); -webkit-tap-highlight-color:transparent; }
    .ng-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.05); }
    .ng-row.sel { background:var(--glow-selected, #5a1a2c); }
    .ng-arrow { width:12px; flex-shrink:0; color:var(--dim); font-size:9px; text-align:center; }
    .ng-name { color:var(--glow-angular, #f06292); }
    .ng-tag { color:var(--dim); font-size:11px; }
    .ng-detail { padding:6px 10px 16px; }
    .ng-title { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font:14px var(--mono); color:var(--glow-angular, #f06292); padding:4px 0 8px; border-bottom:1px solid var(--bdr); margin-bottom:6px; }
    .ng-badge { font:9px/14px var(--ui); background:var(--bg3, #6d1b3b); color:var(--wht, #eee); border-radius:3px; padding:0 4px; }
    .ng-actions { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .ng-sec { font:600 10px/1 var(--ui); text-transform:uppercase; letter-spacing:.06em; color:var(--dim); margin:10px 0 4px; }
    .ng-prop { display:flex; align-items:flex-start; gap:6px; padding:1px 0; font:12px var(--mono); }
    .ng-prop > .k { color:var(--glow-property, #9cdcfe); flex-shrink:0; }
    .ng-prop > .v { flex:1; min-width:0; }
    .ng-prop .sig { color:var(--pur); font-size:10px; }
    .ng-edit { color:var(--acc); cursor:pointer; font-size:11px; padding:0 4px; flex-shrink:0; }
    .ng-editbox { display:flex; gap:4px; margin:2px 0 4px; }
    .ng-editbox input { flex:1; }
    .ng-note { color:var(--dim); font:11px/1.5 var(--ui); padding:4px 0; }
    .ng-version { margin-left:auto; color:var(--dim); font:11px var(--ui); white-space:nowrap; }
  `;
  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }

  function createPanel(container, api) {
    const ui = api.ui, W = api.page.window, unwrap = api.page.unwrap;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "ng-wrap");
    const tb = ui.toolbar();
    const pickBtn = ui.button("⌖ Pick", () => api.page.pick().then((n) => { if (n) selectFromDom(n); }));
    const refreshBtn = ui.button("↻", () => rebuild(true));
    const search = ui.input("Search components", (v) => { filter = v.trim().toLowerCase(); renderTree(); });
    search.style.flex = "1";
    const ver = ui.el("span", "ng-version");
    [pickBtn, refreshBtn, search, ver].forEach((n) => tb.appendChild(n));
    wrap.appendChild(tb);
    const split = ui.split(); wrap.appendChild(split.root);
    container.appendChild(wrap);
    const treeEl = ui.el("div", "ng-tree"); split.left.appendChild(treeEl);
    const detail = ui.el("div", "ng-detail"); split.right.appendChild(detail);

    let roots = [], selected = null, filter = "", timer = null, sig = "", visible = false, snap = "";
    const collapsed = new Set();
    const ng = () => safe(() => (W.ng && typeof W.ng.getComponent === "function") ? W.ng : null, null);

    function hostName(el) {
      const inst = ng() ? safe(() => ng().getComponent(el), null) : null;
      if (inst) return { name: safe(() => inst.constructor.name, "") || el.localName, inst };
      return null;
    }
    function isHostProd(el) {
      if (el.hasAttribute("ng-version")) return true;
      for (const a of el.attributes) if (a.name.indexOf("_nghost-") === 0) return true;
      return false;
    }
    function build() {
      const rootsEl = Array.from(document.querySelectorAll("[ng-version]"));
      const dev = !!ng();
      let budget = 8000;
      return rootsEl.map((rootEl, idx) => {
        const top = { name: "Application" + (idx ? " " + (idx + 1) : ""), kind: "app", el: rootEl, children: [], depth: 0, parent: null, path: "a" + idx };
        (function walk(el, parent) {
          for (const child of Array.from(el.children)) {
            if (budget-- <= 0) return;
            let target = parent;
            const info = dev ? hostName(child) : (isHostProd(child) ? { name: child.localName, inst: null } : null);
            if (info) {
              const node = { name: info.name, tag: child.localName, kind: "comp", el: child, inst: info.inst, children: [], depth: parent.depth + 1, parent };
              node.path = parent.path + "/" + node.tag + "#" + parent.children.length;
              parent.children.push(node);
              target = node;
            }
            walk(child, target);
          }
        })({ children: [rootEl] }, top);
        return top;
      });
    }
    function signature(list) {
      let s = ""; (function w(l) { l.forEach((n) => { s += n.path + "("; w(n.children); s += ")"; }); })(list); return s;
    }
    function byPath(p) { let hit = null; (function w(l) { l.forEach((n) => { if (!hit) { if (n.path === p) hit = n; else w(n.children); } }); })(roots); return hit; }
    function firstComp() { let hit = null; (function w(l) { l.forEach((n) => { if (!hit && n.kind === "comp") hit = n; if (!hit) w(n.children); }); })(roots); return hit; }

    function rebuild(force) {
      if (!force && (document.hidden || detail.querySelector("input:focus, textarea:focus, [contenteditable=true]:focus"))) return;
      const t = build(); const s = signature(t);
      const selPath = selected ? selected.path : null;
      roots = t;
      if (!force && s === sig) { if (selPath) { selected = byPath(selPath); renderDetail(true); } return; }
      sig = s;
      selected = (selPath && byPath(selPath)) || firstComp();
      renderTree(); renderDetail(false);
      const v = safe(() => document.querySelector("[ng-version]").getAttribute("ng-version"), "");
      ver.textContent = roots.length ? "Angular " + v + (ng() ? " · dev" : " · production") : "";
    }
    function matches(n) { return !filter || n.name.toLowerCase().indexOf(filter) >= 0 || (n.tag || "").indexOf(filter) >= 0; }
    function subMatch(n) { return matches(n) || n.children.some(subMatch); }
    function renderTree() {
      treeEl.textContent = "";
      if (!roots.length) { treeEl.appendChild(ui.empty("No Angular app found on this page.\n\nAngular 9+ applications (Ivy) are detected by their root element (ng-version).")); return; }
      const frag = document.createDocumentFragment(); let count = 0;
      (function w(list) {
        list.forEach((n) => {
          if (count > 4000 || (filter && !subMatch(n))) return;
          count++;
          const row = ui.el("div", "ng-row" + (selected === n ? " sel" : ""));
          row.style.paddingLeft = (6 + n.depth * 12) + "px";
          const open = filter ? true : !collapsed.has(n.path);
          const arrow = ui.el("span", "ng-arrow", n.children.length ? (open ? "▼" : "▶") : "");
          row.appendChild(arrow);
          row.appendChild(ui.el("span", "ng-name", n.kind === "app" ? n.name : n.name));
          if (n.tag && n.tag !== n.name) row.appendChild(ui.el("span", "ng-tag", "<" + n.tag + ">"));
          arrow.addEventListener("click", (e) => { e.stopPropagation(); if (collapsed.has(n.path)) collapsed.delete(n.path); else collapsed.add(n.path); renderTree(); });
          ui.onTap(row, () => { selected = n; renderTree(); renderDetail(false); });
          row.addEventListener("mouseenter", () => api.page.highlight(n.el));
          row.addEventListener("mouseleave", () => api.page.unhighlight());
          n._row = row; frag.appendChild(row);
          if (open) w(n.children);
        });
      })(roots);
      treeEl.appendChild(frag);
      if (selected && selected._row) selected._row.scrollIntoView({ block: "nearest" });
    }

    function toPage(text) { const t = String(text).trim(); if (t === "undefined") return undefined; try { return W.JSON.parse(t); } catch (e) { return t; } }
    function asText(v) { if (typeof v === "string") return JSON.stringify(v); if (v === undefined) return "undefined"; try { return W.JSON.stringify(v); } catch (e) { return String(v); } }
    function isSignal(v) { return typeof v === "function" && !!safe(() => ng() && ng().isSignal && ng().isSignal(v), false); }
    function editable(parent, row, initial, save) {
      const e = ui.el("span", "ng-edit", "✎"); e.title = "Edit value";
      e.addEventListener("click", () => {
        const box = ui.el("div", "ng-editbox"); const inp = ui.input("JSON or text"); inp.value = initial;
        const go = () => { try { save(toPage(inp.value)); api.toast("Updated"); } catch (err) { api.console.error("Edit failed: " + err.message); } box.remove(); setTimeout(() => renderDetail(false), 80); };
        inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") go(); if (ev.key === "Escape") box.remove(); });
        box.appendChild(inp); box.appendChild(ui.button("Set", go)); box.appendChild(ui.button("✕", () => box.remove()));
        row.after(box); inp.focus(); inp.select();
      });
      row.appendChild(e);
    }
    function propRow(parent, key, value, onEdit) {
      const r = ui.el("div", "ng-prop");
      r.appendChild(ui.el("span", "k", key + ":"));
      const v = ui.el("div", "v");
      if (isSignal(value)) {
        const cur = safe(() => value(), undefined);
        v.appendChild(ui.inspect(cur, {}));
        v.appendChild(ui.el("span", "sig", "  signal" + (typeof safe(() => value.set, null) === "function" ? "" : " (computed)")));
        r.appendChild(v);
        if (typeof safe(() => value.set, null) === "function") editable(parent, r, asText(cur), (nv) => { value.set(nv); });
      } else {
        v.appendChild(ui.inspect(value, {}));
        r.appendChild(v);
        if (onEdit && typeof value !== "function") editable(parent, r, asText(value), onEdit);
      }
      parent.appendChild(r);
    }
    function snapshot(n) {
      if (!n || !n.inst) return "";
      try { return Object.keys(n.inst).map((k) => { let v = n.inst[k]; if (isSignal(v)) v = v(); try { return k + "=" + W.JSON.stringify(v); } catch (e) { return k; } }).join("|"); } catch (e) { return String(Math.random()); }
    }

    function renderDetail(onlyIfChanged) {
      const n = selected;
      if (onlyIfChanged) { const s = snapshot(n); if (s === snap) return; }
      snap = snapshot(n);
      detail.textContent = "";
      if (!n) { if (roots.length) detail.appendChild(ui.empty("Select a component")); return; }
      const title = ui.el("div", "ng-title");
      title.appendChild(document.createTextNode(n.kind === "app" ? n.name : n.name));
      if (n.tag) title.appendChild(ui.el("span", "ng-badge", "<" + n.tag + ">"));
      detail.appendChild(title);
      const actions = ui.el("div", "ng-actions");
      actions.appendChild(ui.button("Inspect DOM", () => api.page.reveal(n.el)));
      actions.appendChild(ui.button("Scroll into view", () => { try { (n.el).scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} api.page.highlight(n.el); setTimeout(api.page.unhighlight, 1500); }));
      if (n.inst) actions.appendChild(ui.button("$ng → console", () => { try { W.$ng = n.inst; api.console.log("$ng =", unwrap(n.inst)); api.toast("$ng is now available in the console"); } catch (e) {} }));
      detail.appendChild(actions);
      if (n.kind === "app") {
        detail.appendChild(ui.el("div", "ng-note", ng() ? "Development build: select a component to see its properties, inputs, outputs and listeners." : "Production build: Angular removes its debugging API, so only the component tree (from the host elements) is available. Run a development build (ng serve) to inspect properties, inputs, outputs and listeners."));
        return;
      }
      if (!n.inst) { detail.appendChild(ui.el("div", "ng-note", "Production build: properties are not available.")); return; }
      const G = ng();
      const inst = n.inst;
      const meta = safe(() => G.getDirectiveMetadata(inst), null);
      const inputs = meta ? safe(() => Object.keys(meta.inputs || {}), []) : [];
      const outputs = meta ? safe(() => Object.keys(meta.outputs || {}), []) : [];
      const apply = () => { try { G.applyChanges(inst); } catch (e) {} };
      if (inputs.length) {
        detail.appendChild(ui.el("div", "ng-sec", "inputs"));
        inputs.forEach((pub) => { const priv = safe(() => { const m = meta.inputs[pub]; return typeof m === "string" ? m : (m && m[0]) || pub; }, pub); propRow(detail, pub, safe(() => inst[priv]), (v) => { inst[priv] = v; apply(); }); });
      }
      if (outputs.length) {
        detail.appendChild(ui.el("div", "ng-sec", "outputs"));
        outputs.forEach((o) => detail.appendChild(ui.el("div", "ng-prop", "(" + o + ")")));
      }
      const skip = new Set(inputs.map((p) => safe(() => { const m = meta.inputs[p]; return typeof m === "string" ? m : (m && m[0]) || p; }, p)).concat(outputs));
      const props = safe(() => Object.keys(inst), []).filter((k) => !skip.has(k) && !/^(__|ɵ)/.test(k));
      detail.appendChild(ui.el("div", "ng-sec", "properties"));
      if (!props.length) detail.appendChild(ui.el("div", "ng-note", "(none)"));
      props.forEach((k) => propRow(detail, k, safe(() => inst[k]), (v) => { inst[k] = v; apply(); }));
      const dirs = safe(() => Array.from(G.getDirectives(n.el)), []);
      if (dirs.length) { detail.appendChild(ui.el("div", "ng-sec", "directives on the host")); dirs.forEach((d) => detail.appendChild(ui.el("div", "ng-prop", safe(() => d.constructor.name, "directive")))); }
      const lis = safe(() => Array.from(G.getListeners(n.el)), []);
      if (lis.length) {
        detail.appendChild(ui.el("div", "ng-sec", "listeners"));
        lis.forEach((l) => detail.appendChild(ui.el("div", "ng-prop", "(" + safe(() => l.name, "?") + ")  " + safe(() => l.type, "") + (safe(() => l.useCapture, false) ? " · capture" : ""))));
      }
      const provs = safe(() => Array.from(G.ɵgetInjectorProviders(G.getInjector(n.el))), []);
      if (provs.length) {
        detail.appendChild(ui.el("div", "ng-sec", "injector providers"));
        provs.slice(0, 40).forEach((p) => detail.appendChild(ui.el("div", "ng-prop", safe(() => p.token && (p.token.name || p.token._desc || String(p.token)), "token"))));
      }
      if (meta) {
        detail.appendChild(ui.el("div", "ng-sec", "change detection"));
        detail.appendChild(ui.el("div", "ng-prop", safe(() => meta.onPush ? "OnPush" : "Default", "Default") + safe(() => ["", " · emulated encapsulation", " · no encapsulation", " · shadow DOM"][meta.encapsulation] || "", "")));
      }
      detail.appendChild(ui.el("div", "ng-sec", "parents"));
      let p = n.parent, any = false;
      while (p && p.kind !== "app") { any = true; const o = ui.el("div", "ng-prop", p.name); o.style.cursor = "pointer"; o.style.color = "var(--glow-angular, #f06292)"; const t = p; o.addEventListener("click", () => { selected = t; renderTree(); renderDetail(false); }); detail.appendChild(o); p = p.parent; }
      if (!any) detail.appendChild(ui.el("div", "ng-note", "Root component"));
    }

    function selectFromDom(node) {
      rebuild(true);
      const x = (node);
      let best = null, bd = -1;
      (function w(list) { list.forEach((n) => { if (n.kind === "comp" && n.depth > bd && safe(() => { const e = (n.el); return e === x || e.contains(x); }, false)) { best = n; bd = n.depth; } w(n.children); }); })(roots);
      if (!best) { api.toast("No Angular component for this element"); return; }
      selected = best; let p = best.parent; while (p) { collapsed.delete(p.path); p = p.parent; }
      renderTree(); renderDetail(false);
    }

    return {
      onShow() { visible = true; rebuild(true); clearInterval(timer); timer = setInterval(() => { if (visible) rebuild(false); }, 1700); },
      onHide() { visible = false; clearInterval(timer); api.page.unhighlight(); },
      onNavigate() { sig = ""; selected = null; if (visible) setTimeout(() => rebuild(true), 300); },
      onElementSelected(node) { if (visible) selectFromDom(node); },
      dispose() { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "angular",
    title: "Angular",
    icon: ICON,
    order: 61.5,
    detect: function () { return !!document.querySelector("[ng-version]"); },
    description: "Angular components: properties, signals, inputs, outputs, listeners",
    mount: createPanel
  });
})();

/**
 * MobiDevTools v4 — built-in plugin: State
 *
 * A Redux DevTools-style inspector for state managers. page-hooks.js
 * implements the Redux DevTools extension protocol (window.__REDUX_DEVTOOLS_EXTENSION__,
 * __REDUX_DEVTOOLS_EXTENSION_COMPOSE__ and .connect()), so every library that
 * supports Redux DevTools reports to this tab:
 *   Redux, Redux Toolkit, Zustand (devtools middleware), NgRx store-devtools,
 *   Jotai (devtools), MobX-state-tree, Akita, Valtio, …
 *
 * Features: action log with filter, action payload, full state, state diff,
 * time travel (jump to any recorded state), dispatch a custom action,
 * pause/clear, JSON export.
 *
 * Built on the public plugin API, plus the store registry exposed by
 * page-hooks.js in the extension sandbox (modules.__MDT_HOOKS__.stores).
 */
"use strict";

(function () {
  if (!modules.MDT_PLUGINS) return;

  const ICON = ["M12 2L2 7l10 5 10-5-10-5z", "M2 17l10 5 10-5", "M2 12l10 5 10-5"];
  const CSS = `
    .st-wrap { display:flex; flex-direction:column; flex:1; min-height:0; }
    .st-select { background:var(--bg2); color:var(--wht); border:1px solid var(--bdr); border-radius:3px; font:12px var(--ui); height:26px; max-width:180px; }
    .st-list { font:12px var(--mono); }
    .st-row { display:flex; align-items:center; gap:8px; padding:0 8px; min-height:${"var(--touch-sm)"}; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); cursor:pointer; -webkit-tap-highlight-color:transparent; }
    .st-row:hover { background:rgba(var(--glow-ink-rgb, 255,255,255),.04); }
    .st-row.sel { background:var(--glow-selected, #094771); }
    .st-row.cur { box-shadow:inset 3px 0 0 var(--org); }
    .st-row.future { opacity:.45; }
    .st-idx { color:var(--dim); width:34px; text-align:right; flex-shrink:0; }
    .st-type { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--glow-property, #9cdcfe); }
    .st-row.init .st-type { color:var(--dim); }
    .st-time { color:var(--dim); font-size:10px; flex-shrink:0; }
    .st-detail { padding:6px 10px 16px; }
    .st-tabs { display:flex; gap:4px; margin:6px 0 8px; flex-wrap:wrap; }
    .st-diff { font:12px var(--mono); }
    .st-change { padding:3px 0; border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.04); }
    .st-path { color:var(--pur); margin-bottom:2px; }
    .st-vals { display:flex; gap:6px; align-items:flex-start; flex-wrap:wrap; }
    .st-old { background:rgba(244,71,71,.12); border-radius:2px; padding:0 4px; text-decoration:line-through; text-decoration-color:rgba(244,71,71,.6); }
    .st-new { background:rgba(78,201,176,.12); border-radius:2px; padding:0 4px; }
    .st-arrow { color:var(--dim); }
    .st-note { color:var(--dim); font:12px/1.55 var(--ui); padding:4px 0; }
    .st-dispatch { display:flex; gap:4px; margin:6px 0; }
    .st-dispatch input { flex:1; }
    .st-banner { padding:6px 10px; background:rgba(215,186,125,.12); color:var(--wht); font:12px var(--ui); display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  `;

  function safe(fn, d) { try { return fn(); } catch (e) { return d; } }
  function isObj(v) { return v !== null && typeof v === "object"; }
  function keysOf(v) { return safe(() => Object.keys(v), []); }
  function same(a, b) { return a === b || (a !== a && b !== b); }

  /* Recursive state diff — paths like todos.items[2].done */
  function diff(a, b, path, out, depth) {
    if (out.length >= 300) return;
    if (same(a, b)) return;
    const arrA = safe(() => Array.isArray(a), false), arrB = safe(() => Array.isArray(b), false);
    if (depth < 10 && isObj(a) && isObj(b) && arrA === arrB) {
      if (arrA) {
        const n = Math.max(safe(() => a.length, 0), safe(() => b.length, 0));
        for (let i = 0; i < n && out.length < 300; i++) diff(safe(() => a[i]), safe(() => b[i]), path + "[" + i + "]", out, depth + 1);
        return;
      }
      const keys = new Set(keysOf(a).concat(keysOf(b)));
      keys.forEach((k) => {
        const inA = safe(() => Object.prototype.hasOwnProperty.call(a, k), false), inB = safe(() => Object.prototype.hasOwnProperty.call(b, k), false);
        const p = path ? path + (/^[A-Za-z_$][\w$]*$/.test(k) ? "." + k : "[" + JSON.stringify(k) + "]") : k;
        if (inA && !inB) out.push({ path: p, kind: "removed", old: safe(() => a[k]) });
        else if (!inA && inB) out.push({ path: p, kind: "added", now: safe(() => b[k]) });
        else diff(safe(() => a[k]), safe(() => b[k]), p, out, depth + 1);
      });
      return;
    }
    out.push({ path: path || "(state)", kind: "changed", old: a, now: b });
  }

  function createPanel(container, api) {
    const ui = api.ui, H = modules.__MDT_HOOKS__ || null;
    ui.addStyle(CSS);
    const wrap = ui.el("div", "st-wrap");
    container.appendChild(wrap);

    let storeIdx = 0, selected = -1, view = "action", filter = "", timer = null, lastVersion = -1, visible = false, follow = true;
    let shownAction, shownView, shownControl, dispatchDraft = "";
    let shownStoreCount = -1;

    const tb = ui.toolbar();
    const sel = ui.el("select", "st-select");
    sel.addEventListener("change", () => { storeIdx = +sel.value; selected = -1; follow = true; renderAll(); });
    const search = ui.input("Filter actions", (v) => { filter = v.trim().toLowerCase(); renderList(); });
    search.style.flex = "1";
    const pauseBtn = ui.button("❚❚", () => { const s = store(); if (!s) return; s.paused = !s.paused; renderStores(); });
    pauseBtn.title = "Pause / resume recording";
    const clearBtn = ui.button("Clear", () => {
      const s = store();
      const active = s?.actions[s.current < 0 ? s.actions.length - 1 : s.current];
      if (!active) return;
      const baseline = { ...active, type: "@@INIT", action: { type: "@@INIT" }, ts: Date.now() };
      s.actions.splice(0, s.actions.length, baseline);
      s.current = -1; selected = 0; follow = true; H.storeVersion++;
      renderAll();
    });
    const exportBtn = ui.button("⬇ JSON", () => {
      const s = store(); if (!s) return;
      const W = api.page.window;
      const data = s.actions.map((a) => ({ type: a.type, time: new Date(a.ts).toISOString(), action: safe(() => JSON.parse(W.JSON.stringify(a.action)), String(a.action)), state: safe(() => JSON.parse(W.JSON.stringify(a.state)), null) }));
      ui.download("state-" + (s.name || "store").replace(/[^\w.-]+/g, "_") + ".json", JSON.stringify({ store: s.name, actions: data }, null, 2), "application/json");
    });
    [sel, search, pauseBtn, clearBtn, exportBtn].forEach((n) => tb.appendChild(n));
    wrap.appendChild(tb);
    const banner = ui.el("div", "st-banner"); banner.style.display = "none";
    wrap.appendChild(banner);
    const split = ui.split();
    wrap.appendChild(split.root);
    const list = ui.el("div", "st-list"); split.left.appendChild(list);
    const detail = ui.el("div", "st-detail"); split.right.appendChild(detail);

    const stores = () => (H && H.stores) || [];
    const store = () => stores()[storeIdx] || null;
    const canControl = s => s.kind !== "connect" || s.listeners.length > 0;

    function renderStores() {
      const ss = stores();
      if (shownStoreCount !== ss.length) {
        sel.replaceChildren();
        shownStoreCount = ss.length;
      }
      ss.forEach((s, i) => {
        const value = s.name + " (" + s.actions.length + ")";
        if (!sel.options[i]) {
          const option = ui.el("option", "", value);
          option.value = String(i);
          sel.append(option);
        } else if (sel.options[i].textContent !== value) sel.options[i].textContent = value;
      });
      const current = store();
      pauseBtn.classList.toggle("on", Boolean(current?.paused));
      pauseBtn.textContent = current?.paused ? "▶" : "❚❚";
      pauseBtn.setAttribute("aria-pressed", String(Boolean(current?.paused)));
      pauseBtn.disabled = !current;
      clearBtn.disabled = exportBtn.disabled = !current?.actions.length;
      sel.value = String(storeIdx);
      sel.style.display = ss.length > 1 ? "" : "none";
    }
    function empty() {
      list.textContent = ""; detail.textContent = "";
      const msg = !H || !H.supported ? "Page state capture is unavailable." :
        !H.early ? "Reload the page so that Glow can connect to the app's stores: state managers look for Redux DevTools only when the store is created." :
        "No store connected.\n\nSupported: Redux and Redux Toolkit (devTools on by default in development), Zustand with the devtools() middleware, NgRx with StoreDevtoolsModule, Jotai, MobX-state-tree, Akita and any library that supports Redux DevTools.\nPinia and Vuex are in the Vue tab.";
      list.appendChild(ui.empty(msg));
      if (H && H.supported && !H.early) list.appendChild(ui.button("↻ Reload page", () => api.page.reload()));
    }
    function renderAll() {
      if (!stores().length) { renderStores(); empty(); return; }
      renderStores(); renderList(); renderDetail();
    }
    function fmtDelta(a, prev) {
      if (!prev) return new Date(a.ts).toLocaleTimeString();
      const d = a.ts - prev.ts;
      return "+" + (d < 1000 ? d + " ms" : (d / 1000).toFixed(1) + " s");
    }
    function renderList() {
      const s = store(); if (!s) return;
      const scroll = list.scrollTop;
      list.textContent = "";
      const frag = document.createDocumentFragment();
      const cur = s.current;
      s.actions.forEach((a, i) => {
        if (filter && a.type.toLowerCase().indexOf(filter) < 0) return;
        const row = ui.el("div", "st-row" + (i === selected ? " sel" : "") + (i === 0 && /INIT/.test(a.type) ? " init" : "") + (cur >= 0 && i === cur ? " cur" : "") + (cur >= 0 && i > cur ? " future" : ""));
        row.appendChild(ui.el("span", "st-idx", String(i)));
        row.appendChild(ui.el("span", "st-type", a.type));
        row.appendChild(ui.el("span", "st-time", fmtDelta(a, s.actions[i - 1])));
        ui.onTap(row, () => { selected = i; follow = i === s.actions.length - 1; renderList(); renderDetail(); });
        frag.appendChild(row);
      });
      list.appendChild(frag);
      const selRow = list.querySelector(".st-row.sel");
      list.scrollTop = scroll;
      if (selRow && follow) {
        const box = list.getBoundingClientRect();
        const row = selRow.getBoundingClientRect();
        if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom;
      }
      banner.style.display = cur >= 0 ? "" : "none";
      banner.textContent = "";
      if (cur >= 0) {
        banner.appendChild(document.createTextNode(s.kind === "connect" ? "Requested state #" + cur + "." : "Time travel: showing state #" + cur + "."));
        const latest = ui.button("Back to latest", () => {
          try {
            s.jump(s.actions.length - 1);
            s.current = -1; selected = s.actions.length - 1; follow = true;
            renderList(); renderDetail();
          } catch (error) { api.toast("Could not restore the latest state: " + error.message); }
        });
        latest.disabled = !canControl(s);
        banner.appendChild(latest);
      }
    }
    function renderDetail() {
      const s = store();
      if (!s) { detail.replaceChildren(); return; }
      if (selected < 0 || selected >= s.actions.length) selected = s.actions.length - 1;
      const a = s.actions[selected];
      if (!a) { detail.replaceChildren(); return; }
      const control = canControl(s);
      if (a === shownAction && view === shownView && control === shownControl && detail.children.length ||
          detail.querySelector("input:focus")) return;
      shownAction = a;
      shownView = view;
      shownControl = control;
      detail.replaceChildren();
      const head = ui.el("div", "mdt-dsec", "#" + selected + "  " + a.type);
      detail.appendChild(head);
      const tabs = ui.el("div", "st-tabs");
      [["action", "Action"], ["state", "State"], ["diff", "Diff"]].forEach(([id, label]) => {
        const b = ui.button(label, () => { view = id; renderDetail(); }); if (view === id) b.classList.add("on"); tabs.appendChild(b);
      });
      if (s.jump) {
        const j = ui.button("⏮ Jump to this state", () => {
          try { s.jump(selected); api.toast(s.kind === "connect" ? "Requested state #" + selected : "App state set to #" + selected); }
          catch (e) { api.toast("Jump failed: " + e.message); }
          renderList();
        });
        j.disabled = !control || a.state === undefined;
        tabs.appendChild(j);
      }
      detail.appendChild(tabs);
      if (view === "action") detail.appendChild(ui.inspect(a.action, { expanded: true }));
      else if (view === "state") detail.appendChild(ui.inspect(a.state, { expanded: true }));
      else {
        const prev = s.actions[selected - 1];
        if (!prev) { detail.appendChild(ui.el("div", "st-note", "Initial state — nothing to compare.")); }
        else {
          const out = []; diff(prev.state, a.state, "", out, 0);
          if (!out.length) detail.appendChild(ui.el("div", "st-note", "The state did not change."));
          const box = ui.el("div", "st-diff");
          out.forEach((c) => {
            const r = ui.el("div", "st-change");
            r.appendChild(ui.el("div", "st-path", c.path + (c.kind !== "changed" ? "  (" + c.kind + ")" : "")));
            const v = ui.el("div", "st-vals");
            if (c.kind !== "added") { const o = ui.el("span", "st-old"); o.appendChild(ui.inspect(c.old, {})); v.appendChild(o); }
            if (c.kind === "changed") v.appendChild(ui.el("span", "st-arrow", "→"));
            if (c.kind !== "removed") { const n = ui.el("span", "st-new"); n.appendChild(ui.inspect(c.now, {})); v.appendChild(n); }
            r.appendChild(v); box.appendChild(r);
          });
          if (out.length >= 300) box.appendChild(ui.el("div", "st-note", "First 300 changes shown."));
          detail.appendChild(box);
        }
      }
      if (s.dispatch && control) {
        detail.appendChild(ui.el("div", "mdt-dsec", "Dispatch an action"));
        const d = ui.el("div", "st-dispatch");
        const inp = ui.input('{"type": "counter/increment"}', value => { dispatchDraft = value; });
        inp.value = dispatchDraft;
        inp.addEventListener("blur", () => setTimeout(renderDetail, 0));
        const go = () => {
          let obj;
          try { obj = JSON.parse(inp.value); } catch (e) { api.toast("Invalid JSON"); return; }
          if (!obj || typeof obj.type !== "string") { api.toast("The action needs a \"type\""); return; }
          try { s.dispatch(api.page.window.JSON.parse(JSON.stringify(obj))); follow = true; api.toast((s.kind === "connect" ? "Sent " : "Dispatched ") + obj.type); }
          catch (e) { api.toast("Dispatch failed: " + e.message); }
        };
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
        d.appendChild(inp); d.appendChild(ui.button("Dispatch", go));
        detail.appendChild(d);
        if (s.kind === "connect") detail.appendChild(ui.el("div", "st-note", "Libraries connected through connect() (Zustand, NgRx…) decide whether they accept actions from devtools."));
      } else if (s.kind === "connect") detail.appendChild(ui.el("div", "st-note", "The store records actions. It needs a DevTools subscription to receive jump and dispatch requests."));
    }
    function poll() {
      if (!H || !visible || document.hidden) return;
      if (H.storeVersion === lastVersion) return;
      lastVersion = H.storeVersion;
      const s = store();
      if (s && follow && s.current < 0) selected = s.actions.length - 1;
      renderAll();
    }
    return {
      onShow() { visible = true; lastVersion = -1; poll(); clearInterval(timer); timer = setInterval(poll, 400); },
      onHide() { visible = false; clearInterval(timer); },
      dispose() { clearInterval(timer); }
    };
  }

  modules.MDT_PLUGINS.register({
    id: "state",
    title: "State",
    icon: ICON,
    order: 62,
    description: "Redux, Redux Toolkit, Zustand, NgRx… actions, state, diff, time travel",
    mount: createPanel
  });
})();

/* Glow panel, adapted from MobiDevTools 4.5.2 (MIT). */
(function () {
  "use strict";
  const MDT_VERSION = "4.6.3";
  const PANEL_T0 = Date.now();

  /* ═══════════════════════════════════════════════════════════
     DETECT ENVIRONMENT
  ═══════════════════════════════════════════════════════════ */
  const IS_FIREFOX = typeof InstallTrigger !== "undefined" || navigator.userAgent.includes("Firefox");
  const IS_MOBILE  = /Mobi|Android|iPhone|iPad|Touch/i.test(navigator.userAgent) || ("ontouchstart" in window);
  const IS_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /* ═══════════════════════════════════════════════════════════
     SHADOW HOST + STYLES
     Everything the panel draws lives inside a closed shadow root attached to
     a neutral <mobidevtools-host>. `all: initial` cuts CSS inheritance from
     the page; `display: contents` makes the host itself take no space.
  ═══════════════════════════════════════════════════════════ */
  const HOST = document.createElement("mobidevtools-host");
  HOST.dataset.glowTheme = glowTheme;
  HOST.style.setProperty("all", "initial", "important");
  HOST.style.setProperty("display", "contents", "important");
  const SHADOW = HOST.attachShadow({ mode: "closed" });
  installStyle(SHADOW, modules.MDT_STYLES(IS_MOBILE, IS_IOS).replace(/:root\s*\{/g, ":host {") + workspaceCSS + `
    .glow-heritage { color:${glowBrand.dark}; }
    :host([data-glow-theme="light"]) .glow-heritage { color:${glowBrand.light}; }
    :host([data-glow-theme="pixel"]) .glow-heritage { color:${glowBrand.light}; }`);
  /* Shadow-aware lookups for code that used document.* on our own UI */
  const $q = (sel) => SHADOW.querySelector(sel);
  const isToolNode = node => node?.matches?.(glowSurfaceSelector);
  /* Events that happen inside the panel stay inside the panel: without this a
     tap in MobiDevTools reached the page's own click/keyboard handlers
     ("click outside to close" menus, site shortcuts like "/" on GitHub…). */
  ["click", "dblclick", "auxclick", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend",
   "keydown", "keyup", "keypress", "input", "change", "beforeinput", "focusin", "focusout", "wheel",
   "contextmenu", "submit", "paste", "copy", "cut", "selectstart"].forEach(function (t) {
    /* passive for touch/wheel: stopping propagation never needs preventDefault,
       and a non-passive listener would make Firefox for Android delay scrolling */
    HOST.addEventListener(t, function (e) { e.stopPropagation(); }, /^(touch|wheel)/.test(t) ? { passive: true } : false);
  });
  /* Close a floating menu on a click/tap anywhere else (inside or outside the panel) */
  let activeDismiss;
  function onOutsideClick(menuEl, close, anchor) {
    activeDismiss?.();
    const scope = new AbortController();
    const opts = { capture: true, signal: scope.signal };
    function finish() {
      if (scope.signal.aborted) return;
      scope.abort();
      if (activeDismiss === finish) activeDismiss = null;
      close();
    }
    activeDismiss = finish;
    // The event that opened the menu is already past capture when this runs.
    SHADOW.addEventListener("click", event => {
      if (!event.composedPath().includes(menuEl) && !event.composedPath().includes(anchor)) finish();
    }, opts);
    document.addEventListener("click", event => { if (event.target !== HOST) finish(); }, opts);
    document.addEventListener("keydown", event => { if (event.key === "Escape") finish(); }, opts);
    return finish;
  }
  function placeContextMenu(menu, x, y) {
    const view = window.visualViewport;
    const left = (view?.offsetLeft || 0) + 4;
    const top = (view?.offsetTop || 0) + 4;
    const width = (view?.width || innerWidth) - 8;
    const height = (view?.height || innerHeight) - 8;
    Object.assign(menu.style, {
      boxSizing: "border-box", maxWidth: width + "px", maxHeight: height + "px",
      minWidth: Math.min(width, parseFloat(menu.style.minWidth) || 170) + "px",
      overflow: "auto", overscrollBehavior: "contain",
    });
    SHADOW.append(menu);
    const rect = menu.getBoundingClientRect();
    menu.style.left = Math.max(left, Math.min(x, left + width - rect.width)) + "px";
    menu.style.top = Math.max(top, Math.min(y, top + height - rect.height)) + "px";
  }
  // Pointer movement cancels a hold without interrupting native scroll or selection.
  function onLongPress(container, targetOf, onPress) {
    let pending, fired;
    function stop() {
      clearTimeout(pending?.timer);
      pending = null;
    }
    container.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.pointerType !== "touch") { stop(); return; }
      fired = null;
      const target = targetOf(event);
      if (!target) return;
      stop();
      const { pointerId: id, clientX: x, clientY: y } = event;
      pending = { id, x, y, timer: setTimeout(() => {
        if (!target.isConnected || !pending || pending.id !== id) return;
        fired = { target, at: performance.now() };
        stop();
        onPress(target, x, y);
      }, 440) };
    }, { passive: true });
    container.addEventListener("pointermove", event => {
      if (pending?.id === event.pointerId && Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 10) stop();
    }, { passive: true });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture", "scroll"]) {
      container.addEventListener(name, stop, { capture: true, passive: true });
    }
    container.addEventListener("click", event => {
      if (event.detail > 0 && fired?.target.contains(event.target) && performance.now() - fired.at < 850) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      fired = null;
    }, true);
    container.addEventListener("contextmenu", event => {
      if (event.pointerType === "touch" && (pending || fired)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (pending) {
          const target = targetOf(event);
          const { x, y } = pending;
          stop();
          if (target) {
            fired = { target, at: performance.now() };
            onPress(target, x, y);
          }
        }
      }
    }, true);
  }
  /* Keep the host attached even if the page rewrites <html>'s children */
  function attachHost() {
    if (!HOST.isConnected) document.documentElement.appendChild(HOST);
  }
  let hostRepair = 0;
  let lastHostRepair = 0;
  const hostWatcher = new MutationObserver(() => {
    if (HOST.isConnected || closed || !visible || hostRepair) return;
    hostRepair = setTimeout(() => {
      hostRepair = 0;
      if (!visible || closed || HOST.isConnected) return;
      lastHostRepair = performance.now();
      attachHost();
    }, Math.max(0, 180 - (performance.now() - lastHostRepair)));
  });

  /* ═══════════════════════════════════════════════════════════
     HELPERS
  ═══════════════════════════════════════════════════════════ */
  const NS = "http://www.w3.org/2000/svg";
  function svg(paths, vb) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", vb || "0 0 24 24"); s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    paths.forEach(d => {
      if (d[0] === "C") { const [cx,cy,r] = d.slice(1).split(","); const c = document.createElementNS(NS,"circle"); c.setAttribute("cx",cx);c.setAttribute("cy",cy);c.setAttribute("r",r);s.appendChild(c); }
      else if (d[0] === "R") { const [x,y,w,h,rx] = d.slice(1).split(","); const r = document.createElementNS(NS,"rect"); r.setAttribute("x",x);r.setAttribute("y",y);r.setAttribute("width",w);r.setAttribute("height",h);if(rx)r.setAttribute("rx",rx);s.appendChild(r); }
      else { const p = document.createElementNS(NS,"path"); p.setAttribute("d",d); s.appendChild(p); }
    });
    return s;
  }
  function el(tag, cls) { const e = document.createElement(tag); if (tag === "button") e.type = "button"; if (cls) e.className = cls; return e; }
  function sp(cls, t) { const s = el("span", cls); if (t !== undefined) s.textContent = t; return s; }
  function tx(t) { return document.createTextNode(String(t)); }
  function trunc(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n-1) + "…" : s; }
  function ts() { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.${p3(d.getMilliseconds())}`; }
  function p2(n) { return n < 10 ? "0"+n : n; }
  function p3(n) { return n < 10 ? "00"+n : n < 100 ? "0"+n : n; }
  function fmtBytes(b) { return b == null || !Number.isFinite(b) || b < 0 ? "—" : b < 1024 ? b+"B" : b < 1048576 ? (b/1024).toFixed(1)+"KB" : (b/1048576).toFixed(2)+"MB"; }
  function dlText(name, txt) { const b = new Blob([txt], {type:"text/plain"}); const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href=u; a.download=name; document.documentElement.appendChild(a); a.click(); document.documentElement.removeChild(a); setTimeout(() => URL.revokeObjectURL(u), 5000); }

  /* ═══════════════════════════════════════════════════════════
     STATE
  ═══════════════════════════════════════════════════════════ */
  const ST = {
    logs: [], net: [], history: [], hidx: -1,
    netSel: null, netDetTab: "headers",
    activeTab: "console", logFilter: "all", logSearch: "", netFilter: "", netTypeFilter: "all",
    paused: false, preserveLog: false,
    errCount: 0, warnCount: 0, netCount: 0,
    domSel: null,
    // Sources state
    srcFiles: [], srcSel: null, srcCache: Object.create(null),
    srcOpenTabs: [],       // Array of {url, type, name}
    srcActiveTab: null,
    srcBreakpoints: new Map(), // url → Set of line numbers
    srcNavCollapsed: IS_IOS || IS_MOBILE,
    srcDbgCollapsed: IS_IOS,
    srcPrettyPrint: false,
    srcCoverage: {},
    snippets: [],          // Array of {id, name, code}
    cspViolations: [],     // securitypolicyviolation events (Debugger ▸ CSP)
    lastResult: undefined, // $_
  };

  /* ═══════════════════════════════════════════════════════════
     SETTINGS — global (browser.storage.local), not per site
  ═══════════════════════════════════════════════════════════ */
  const SETTINGS_KEY = "mdtSettings";
  const SET = {
    preserveLog: false, maskCredentials: false, timestamps: false, groupSim: true, logXHR: false, showNetErrors: true,
    acHistory: true, eagerEval: true, keepHistory: true, historyAcrossReload: false, preserveNet: false, autoBeautify: true,
    panelHeight: 0, panelMaximized: false, lastTab: "console",
    watches: [], tabOrder: [], hiddenTabs: [], domSide: 0, aiOn: true, aiBubbles: true, aiExplain: ""
  };
  let _saveT = null;
  function flushSettings() {
    clearTimeout(_saveT);
    _saveT = null;
    void glowRuntime.settings.set({ [SETTINGS_KEY]: SET });
  }
  function saveSettings() {
    clearTimeout(_saveT);
    _saveT = setTimeout(flushSettings, 180);
  }
  flushPanelSettings = () => { if (_saveT != null) flushSettings(); };
  /* Re-fetching a page resource for the Sources/Network viewers: send the
     user's cookies only to the page's own origin, never to third parties. */
  function mdtCred(url) {
    try { return new URL(url, location.href).origin === location.origin ? "include" : "omit"; } catch (e) { return "omit"; }
  }
  /* Opt-in persistence is scoped to the current origin and tab. */
  const historySessionKey = "glow:console-command-history";
  function saveHistory() {
    if (!SET.keepHistory) {
      void glowRuntime.settings.remove("mdtHistory");
      writeSession(historySessionKey, null);
      return;
    }
    const recent = ST.history.slice(-300);
    void glowRuntime.settings.set({ mdtHistory: recent });
    let units = 0;
    const retained = [];
    if (SET.historyAcrossReload) {
      for (let index = recent.length - 1; index >= 0; index--) {
        const command = recent[index];
        if (command.length > 8192 || units + command.length > 65536) continue;
        units += command.length;
        retained.unshift(command);
      }
    }
    writeSession(historySessionKey, SET.historyAcrossReload ? retained : null);
  }

  /* ═══════════════════════════════════════════════════════════
     BUILD UI
  ═══════════════════════════════════════════════════════════ */
  const root = el("div"); root.id = "mdt-root";
  const handle = el("div"); handle.id = "mdt-handle"; root.appendChild(handle);
  const topbar = el("div"); topbar.id = "mdt-topbar"; root.appendChild(topbar);
  /* Tabs scroll independently of the window controls. */
  const tabStrip = el("div"); tabStrip.id = "mdt-tabstrip"; tabStrip.setAttribute("role", "tablist"); tabStrip.setAttribute("aria-label", "Glow panels"); topbar.appendChild(tabStrip);
  const tbActions = el("div"); tbActions.id = "mdt-tbactions"; topbar.appendChild(tbActions);
  const panelsEl = el("div"); panelsEl.id = "mdt-panels"; root.appendChild(panelsEl);
  /* 4.2: while picking, the panel shrinks to this bar so the page is free */
  const pickBar = el("div"); pickBar.id = "mdt-pickbar"; root.appendChild(pickBar);
  const pickBarTxt = el("span"); pickBarTxt.id = "mdt-pickbar-txt"; pickBar.appendChild(pickBarTxt);
  const pickBarCancel = el("button"); pickBarCancel.id = "mdt-pickbar-cancel"; pickBarCancel.textContent = "Cancel"; pickBar.appendChild(pickBarCancel);

  // Tab definitions live in icons-data.js (data-only module).
  const TABS = (modules.MDT_ICONS && modules.MDT_ICONS.TABS) || [];
  const tabEls = {}, badges = {};
  TABS.forEach(t => {
    const b = el("button","mdt-tab"); b.dataset.tab = t.id;
    if (t.id === "guide") { b.style.color="var(--org)"; }
    b.dataset.label = t.label;
    b.appendChild(svg(t.icon)); b.appendChild(tx(" "+t.label));
    if (t.id === "console") { const bg = sp("mdt-badge"); bg.style.display="none"; b.appendChild(bg); badges.err = bg; }
    if (t.id === "network") { const bg = sp("mdt-badge"); bg.style.display="none"; b.appendChild(bg); badges.net = bg; }
    b.addEventListener("click", () => switchTab(t.id));
    tabStrip.appendChild(b); tabEls[t.id] = b;
  });
  /* Minimize and close continue to use the existing page menu and extension action. */
  const minBtn = el("button"); minBtn.id = "mdt-minbtn"; minBtn.textContent = "\u2013";
  minBtn.title = "Minimize Glow";
  const menuBtn = el("button"); menuBtn.id = "mdt-menubtn"; menuBtn.textContent = "\u22ee";
  menuBtn.title = "Panels: show, hide, reorder (Ctrl+[ / Ctrl+] to switch)";
  menuBtn.setAttribute("aria-haspopup", "dialog"); menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.addEventListener("click", function (e) { e.stopPropagation(); toggleTabMenu(); }); tbActions.appendChild(menuBtn);
  minBtn.addEventListener("click", hidePanel); tbActions.appendChild(minBtn);
  const maxBtn = el("button"); maxBtn.id = "mdt-maxbtn";
  maxBtn.setAttribute("aria-controls", "mdt-panels");
  maxBtn.addEventListener("click", () => {
    endResize(true);
    SET.panelMaximized = !SET.panelMaximized;
    updateMaximizeControl();
    flushSettings();
    syncPanelViewport();
  });
  tbActions.appendChild(maxBtn);
  updateMaximizeControl();
  const closeBtn = el("button"); closeBtn.id = "mdt-closebtn"; closeBtn.textContent = "✕";
  closeBtn.title = "Close DevTools on this page";
  closeBtn.addEventListener("click", function () { closeDevTools(); }); tbActions.appendChild(closeBtn);

  function updateMaximizeControl() {
    const maximized = SET.panelMaximized;
    root.classList.toggle("mdt-maximized", maximized);
    maxBtn.title = maximized ? "Restore Glow size" : "Maximize Glow";
    maxBtn.setAttribute("aria-label", maxBtn.title);
    maxBtn.replaceChildren(svg(maximized ? ["M8 6h10v10", "R5,9,10,10,1"] : ["R5,5,14,14,1"]));
  }

  /* ── Elements panel ── */
  const pElements = el("div","mdt-panel"); pElements.id = "p-elements"; panelsEl.appendChild(pElements);
  const domOuter = el("div"); domOuter.id="mdt-dom-outer"; pElements.appendChild(domOuter);

  /* Toolbar */
  const domTB = el("div","mdt-toolbar");
  const domSearch = el("input","mdt-tbinput"); domSearch.type="text"; domSearch.placeholder="CSS selector or search…";
  domSearch.addEventListener("input", () => {
    const q=domSearch.value.trim();
    if(!q){renderDom(document.documentElement);}
    else{try{const f=document.querySelector(q);if(f){renderDom(document.documentElement,f);selectDomNode(f);}}catch(e){}}
  });
  domTB.appendChild(domSearch);
  /* Pick button — pointer/cursor icon (arrow + circle) */
  const pickBtn = el("button","mdt-tbtn mdt-pick-btn"); pickBtn.title="Select element in page to inspect (\u2318)";
  /* Cursor arrow icon as SVG */
  pickBtn.appendChild(svg(["M4 4l6 18 3-7 7-3z"],"0 0 24 24"));
  pickBtn.addEventListener("click",startInspect); domTB.appendChild(pickBtn);
  const refreshDomBtn = el("button","mdt-tbtn"); refreshDomBtn.title="Refresh DOM";
  refreshDomBtn.appendChild(svg(["M23 4v6h-6","M1 20v-6h6","M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"]));
  refreshDomBtn.addEventListener("click",()=>renderDom(document.documentElement)); domTB.appendChild(refreshDomBtn);
  domOuter.appendChild(domTB);

  /* Three-section: tree | styles, + breadcrumb at bottom */
  const domSplit = el("div"); domSplit.id="mdt-dom-split"; domOuter.appendChild(domSplit);
  const domTree = el("div"); domTree.id="mdt-dom-tree"; domSplit.appendChild(domTree);

  /* RIGHT — Styles sidebar */
  const domSide = el("div"); domSide.id="mdt-dom-side"; domSplit.appendChild(domSide);
  /* Sidebar tabs */
  const stylesTabs = el("div"); stylesTabs.id="mdt-styles-tabs"; domSide.appendChild(stylesTabs);
  const STABS = [["styles","Styles"],["computed","Computed"],["layout","Layout"],["listeners","Event Listeners"],["diagnostics","Diagnostics"]];
  let activeStyleTab = "styles";
  STABS.forEach(([id, label]) => {
  const b = el("button","mdt-stab"+(id==="styles"?" on":""));
  b.textContent = label;
  b.dataset.st = id;
  b.addEventListener("click", () => {
    activeStyleTab = id;
    stylesTabs.querySelectorAll(".mdt-stab").forEach(x => x.classList.toggle("on", x.dataset.st === id));
    stylesFilter.style.display = id === "styles" ? "flex" : "none";
    stylesBody.style.display    = (id === "styles" || id === "layout") ? "block" : "none";
    computedBody.style.display  = id === "computed"  ? "block" : "none";
    listenersBody.style.display = id === "listeners" ? "block" : "none";
    domDiagnostics.hidden = id !== "diagnostics";
    var target = ST.domSel || document.body;
    if (id === "styles") showStylesPanel(target, sfInput.value || "");
    else if (id === "layout") showLayoutPanel(target);
    else if (id === "computed") showComputedPanel(target);
    else if (id === "listeners") showListenersPanel(target);
    else if (id === "diagnostics") renderDomDiagnostics(target);
  });
  stylesTabs.appendChild(b);
});
  /* Filter bar */
  const stylesFilter = el("div"); stylesFilter.id="mdt-styles-filter"; domSide.appendChild(stylesFilter);
  const sfInput = el("input"); sfInput.placeholder="Filter"; sfInput.addEventListener("input",()=>{ if(ST.domSel)showStylesPanel(ST.domSel,sfInput.value); }); stylesFilter.appendChild(sfInput);
  const sfHov = el("button", "mdt-sf-btn");
  sfHov.textContent = ":hov";
  sfHov.title = "Preview CSS rules for :hover";
  sfHov.setAttribute("aria-pressed", "false");
  sfHov.addEventListener("click", () => {
    sfHov.setAttribute("aria-pressed", String(sfHov.classList.toggle("on")));
    refreshStyles();
  });
  stylesFilter.append(sfHov);
  const sfCls = el("button", "mdt-sf-btn");
  sfCls.textContent = ".cls";
  sfCls.title = "Edit selected element classes";
  sfCls.addEventListener("click", () => stylesBody.querySelector("[data-glow-class-editor] .mdt-style-val")?.click());
  stylesFilter.append(sfCls);
  const sfNew = el("button","mdt-sf-btn"); sfNew.textContent="+"; sfNew.title="New style rule for the selected element"; sfNew.addEventListener("click",function(){ if (ST.domSel) addNewRule(ST.domSel); }); stylesFilter.appendChild(sfNew);
  /* Styles body */
  const stylesBody = el("div"); stylesBody.id="mdt-styles-body"; domSide.appendChild(stylesBody);
  const computedBody = el("div"); computedBody.id="mdt-computed-body"; computedBody.style.display="none"; domSide.appendChild(computedBody);
  const listenersBody = el("div"); listenersBody.id="mdt-listeners-body";
listenersBody.style.cssText = "flex:1;overflow-y:auto;display:none;scrollbar-width:thin;-webkit-overflow-scrolling:touch;";
domSide.appendChild(listenersBody);
  const domDiagnostics = el("div", "glow-dom-diagnostics");
  domDiagnostics.hidden = true;
  domSide.append(domDiagnostics);
  function renderDomDiagnostics(node) {
    domDiagnostics.replaceChildren();
    if (!(node instanceof Element)) return;
    const section = title => domDiagnostics.append(sp("mdt-dsec", title));
    function entry(label, value) {
      const line = el("div", "mdt-drow");
      line.append(sp("mdt-dk", label), sp("mdt-dv", String(value)));
      domDiagnostics.append(line);
    }
    section("Accessibility signals");
    entry("Element", node.localName);
    entry("Declared role", node.getAttribute("role") || "No explicit role");
    entry("Keyboard tab index", node.tabIndex);
    entry("ARIA label attribute", node.getAttribute("aria-label") ?? "Absent");
    const ids = node.getAttribute("aria-labelledby")?.trim().split(/\s+/).filter(Boolean).slice(0, 10) || [];
    for (const id of ids) {
      const ref = node.getRootNode().getElementById?.(id);
      entry("Label reference", id + (ref ? " · found" : " · missing"));
    }
    entry("In an aria-hidden subtree", node.closest('[aria-hidden="true"]') ? "Yes" : "No in this tree");
    entry("In an inert subtree", node.closest("[inert]") ? "Yes" : "No in this tree");
    entry("Alt attribute", node.getAttribute("alt") ?? "Absent");
    domDiagnostics.append(sp("mdt-net-note", "DOM attributes and properties. The browser accessibility tree and computed accessible name require an inspector backend."));
    section("Web Animations");
    if (!glowRuntime.configure().animationInspection) {
      entry("Status", "Unavailable in this browser");
      return;
    }
    const animations = node.getAnimations().slice(0, 30);
    if (!animations.length) entry("Status", "No animations exposed for this element");
    for (const animation of animations) {
      const name = animation.animationName || animation.transitionProperty || animation.id || "Animation";
      const timing = animation.effect?.getComputedTiming();
      const time = typeof animation.currentTime === "number" ? animation.currentTime.toFixed(1) + " ms" : "Time unavailable";
      const progress = typeof timing?.progress === "number" ? " · " + Math.round(timing.progress * 100) + "%" : "";
      entry(name, animation.playState + " · " + time + progress);
    }
    domDiagnostics.append(actionRefresh("Refresh diagnostics", () => renderDomDiagnostics(node)));
  }
  function actionRefresh(label, run) {
    const button = el("button", "mdt-tbtn");
    button.textContent = label;
    button.addEventListener("click", run);
    return button;
  }
  const domSideInner = stylesBody; // alias for compatibility

  /* ── Resizable Styles sidebar (like Chrome's Elements splitter) ──
     Desktop: drag the vertical line. Phone: drag the grip bar with a finger.
     Double-tap / double-click cycles small → medium → large. Arrow keys move
     it by 16px. The size is saved for all sites (SET.domSide, px). */
  const domGut = el("div"); domGut.id = "mdt-dom-gutter";
  domGut.appendChild(el("span", "mdt-grip"));
  domGut.tabIndex = 0;
  domGut.setAttribute("role", "separator");
  domGut.setAttribute("aria-orientation", IS_MOBILE ? "horizontal" : "vertical");
  domGut.setAttribute("aria-label", "Resize the Styles pane");
  domGut.title = "Drag to resize · double-tap: small / medium / large";
  domSplit.insertBefore(domGut, domSide);
  const SIDE_MIN = IS_MOBILE ? 96 : 200;
  function stackStyles() { return IS_MOBILE && !(workspace.enabled && pElements.classList.contains("glow-wide-panel")); }
  function sideRoom() { const r = domSplit.getBoundingClientRect(); return stackStyles() ? r.height - 64 : r.width - 140; }
  function sideNow() { return stackStyles() ? domSide.offsetHeight : domSide.offsetWidth; }
  function setSide(px, save) {
    px = Math.round(Math.max(SIDE_MIN, Math.min(px, Math.max(SIDE_MIN, sideRoom()))));
    domSplit.style.setProperty(workspace.enabled && !stackStyles() ? "--glow-style-width" : "--mdt-side", px + "px");
    domGut.setAttribute("aria-valuenow", String(px));
    if (save && (!workspace.enabled || stackStyles())) { SET.domSide = px; saveSettings(); }
  }
  if (SET.domSide > 0) domSplit.style.setProperty("--mdt-side", SET.domSide + "px");
  new MutationObserver(function () { domSplit.classList.toggle("mdt-side-on", domSide.classList.contains("on")); })
    .observe(domSide, { attributes: true, attributeFilter: ["class"] });
  let sg = null, _sgRaf = 0, _sgTap = 0;
  domGut.addEventListener("pointerdown", function (e) {
    if (e.button > 0) return;
    e.preventDefault(); e.stopPropagation();
    const now = Date.now();
    if (now - _sgTap < 450) {                          /* double tap: cycle sizes */
      _sgTap = 0;
      const room = sideRoom(), cur = sideNow();
      const steps = stackStyles() ? [0.3, 0.55, 0.85].map(function (f) { return Math.round((room + 64) * f); })
                              : [280, Math.round((room + 140) * 0.45), Math.round((room + 140) * 0.7)];
      const lim = Math.max(SIDE_MIN, room);
      for (let i = 0; i < steps.length; i++) steps[i] = Math.min(lim, steps[i]);
      let next = steps[0];
      for (let i = 0; i < steps.length; i++) if (steps[i] > cur + 8) { next = steps[i]; break; }
      setSide(next, true);
      return;
    }
    _sgTap = now;
    sg = { x: e.clientX, y: e.clientY, start: sideNow(), id: e.pointerId, moved: false, target: sideNow() };
    try { domGut.setPointerCapture(e.pointerId); } catch (x) {}
    domGut.classList.add("drag"); domSplit.classList.add("mdt-splitting");
  });
  domGut.addEventListener("pointermove", function (e) {
    if (!sg || e.pointerId !== sg.id) return;
    e.preventDefault();
    const d = stackStyles() ? sg.y - e.clientY : sg.x - e.clientX;   /* up / left = bigger */
    if (Math.abs(d) > 3) sg.moved = true;
    sg.target = sg.start + d;
    if (_sgRaf) return;
    _sgRaf = requestAnimationFrame(function () { _sgRaf = 0; if (sg) setSide(sg.target, false); });
  });
  function endSide(e) {
    if (!sg || (e && e.pointerId !== sg.id)) return;
    const t = sg.target, moved = sg.moved; sg = null;
    if (_sgRaf) { cancelAnimationFrame(_sgRaf); _sgRaf = 0; }
    domGut.classList.remove("drag"); domSplit.classList.remove("mdt-splitting");
    if (moved) { _sgTap = 0; setSide(t, true); }
  }
  domGut.addEventListener("pointerup", endSide);
  domGut.addEventListener("pointercancel", endSide);
  domGut.addEventListener("lostpointercapture", endSide);
  domGut.addEventListener("keydown", function (e) {
    const grow = stackStyles() ? "ArrowUp" : "ArrowLeft", shrink = stackStyles() ? "ArrowDown" : "ArrowRight";
    let v = null;
    if (e.key === grow) v = sideNow() + 16;
    else if (e.key === shrink) v = sideNow() - 16;
    else if (e.key === "Home") v = SIDE_MIN;
    else if (e.key === "End") v = sideRoom();
    if (v === null) return;
    e.preventDefault(); e.stopPropagation(); setSide(v, true);
  });

  /* BOTTOM breadcrumb */
  const domBreadcrumb = el("div"); domBreadcrumb.id="mdt-dom-breadcrumb"; domOuter.appendChild(domBreadcrumb);

  /* ── Console panel — Chrome-identical layout ── */
  const pConsole = el("div","mdt-panel"); pConsole.id="p-console"; panelsEl.appendChild(pConsole);
  const conOuter = el("div"); conOuter.id="mdt-con-outer"; pConsole.appendChild(conOuter);

  /* Settings panel (hidden, toggled by gear icon) */
  const conSettings = el("div"); conSettings.id="mdt-con-settings"; conOuter.appendChild(conSettings);
  const CON_SETTINGS = [
    ["Preserve page logs across same-site reloads",          "preserveLog"],
    ["Show timestamps",                      "timestamps"],
    ["Group identical consecutive messages", "groupSim"],
    ["Log XMLHttpRequests / fetch",          "logXHR"],
    ["Show network & CSP errors",            "showNetErrors"],
    ["Autocomplete from history",            "acHistory"],
    ["Mask common credentials in network and storage", "maskCredentials"],
    ["Eager evaluation",                     "eagerEval"],
    ["Remember console history on this page",             "keepHistory"],
    ["Save command text in this tab’s site storage across reloads", "historyAcrossReload"],
  ];
  const conChecks = {};
  CON_SETTINGS.forEach(function (cfg) {
    const key = cfg[1];
    ST[key] = SET[key];
    const lbl = el("label", "mdt-con-ck");
    const cb = el("input"); cb.type = "checkbox"; cb.checked = !!SET[key];
    cb.addEventListener("change", function () {
      ST[key] = SET[key] = cb.checked; saveSettings();
      if (key === "preserveLog") { try { glowRuntime.send({ action: "setPreserve", preserveLog: cb.checked }).catch(function () {}); } catch (e) {} }
      if (key === "timestamps" || key === "groupSim") { _needFull = true; renderLogs(); }
      if (key === "maskCredentials") setMask(cb.checked);
      if (key === "keepHistory" || key === "historyAcrossReload") saveHistory();
      if (key === "eagerEval") renderPreview();
    });
    conChecks[key] = cb;
    lbl.appendChild(cb); lbl.appendChild(tx(" " + cfg[0])); conSettings.appendChild(lbl);
  });
  function applyLoadedSettings(saved) {
    if (saved && typeof saved === "object") Object.keys(SET).forEach(function (key) {
      const value = saved[key];
      if (key === "watches" || key === "tabOrder" || key === "hiddenTabs") {
        if (Array.isArray(value)) SET[key] = value.filter(item => typeof item === "string").slice(0, 80);
      } else if (typeof value === typeof SET[key] && (typeof value !== "number" || Number.isFinite(value))) {
        SET[key] = value;
      }
    });
    CON_SETTINGS.forEach(function (cfg) { const k = cfg[1]; ST[k] = SET[k]; if (conChecks[k]) conChecks[k].checked = !!SET[k]; });
    restoreDockHeight();
    updateMaximizeControl();
    syncPanelViewport();
    if (netPreserve) netPreserve.checked = !!SET.preserveNet;
    setMask(SET.maskCredentials);
    applyTabLayout();
    if (SET.domSide > 0) domSplit.style.setProperty("--mdt-side", Math.round(SET.domSide) + "px");
    /* 4.5: the only AI left is Explain in the console. Whoever switched all AI off in 4.4 keeps it off. */
    if (SET.aiOn === false) { SET.aiExplain = "off"; SET.aiOn = true; }
    applyExplainMode();
  }

  /* 4.5: AI lives in the console only: sparkles next to each error explain it in place. */
  const aiHd = el("div", "mdt-con-hd"); aiHd.textContent = "AI"; conSettings.appendChild(aiHd);
  function aiExplainOn() { return SET.aiExplain !== "off" && SET.aiBubbles !== false; }
  const aiExLbl = el("label", "mdt-con-ck"), aiExCb = el("input"); aiExCb.type = "checkbox"; aiExCb.id = "mdt-ai-explain-toggle";
  aiExCb.addEventListener("change", function () {
    SET.aiExplain = aiExCb.checked ? "on" : "off"; SET.aiBubbles = aiExCb.checked;
    saveSettings(); applyExplainMode(); _needFull = true; renderLogs();
  });
  aiExLbl.appendChild(aiExCb); aiExLbl.appendChild(tx(" Sparkles to explain errors")); conSettings.appendChild(aiExLbl);
  function applyExplainMode() {
    const on = aiExplainOn();
    root.classList.toggle("mdt-ai-nobub", !on);
    aiExCb.checked = on;
  }

  /* Main toolbar */
  const conTB = el("div"); conTB.id="mdt-con-toolbar"; conOuter.appendChild(conTB);

  /* Clear button */
  const clrBtn = el("button","mdt-con-tbtn"); clrBtn.title="Clear console (Ctrl+L)";
  clrBtn.appendChild(svg(["M3 6h18","M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]));
  clrBtn.addEventListener("click",function(){ clearConsole(false); });
  conTB.appendChild(clrBtn);

  /* Stop/pause */
  const pauseBtn = el("button","mdt-con-tbtn"); pauseBtn.title="Pause log";
  pauseBtn.setAttribute("aria-label", pauseBtn.title);
  pauseBtn.setAttribute("aria-pressed", "false");
  pauseBtn.appendChild(svg(["M6 4h4v16H6z","M14 4h4v16h-4z"]));
  pauseBtn.addEventListener("click", () => {
    HOOKS?.flush();
    ST.paused = !ST.paused;
    _groupStack.length = 0;
    pauseBtn.classList.toggle("on", ST.paused);
    pauseBtn.title = ST.paused ? "Resume log" : "Pause log";
    pauseBtn.setAttribute("aria-pressed", String(ST.paused));
  });
  conTB.appendChild(pauseBtn);

  conTB.appendChild(el("div","mdt-con-sep"));

  /* Filter input — with magnifier */
  const logSearch = el("input"); logSearch.id="mdt-con-filter"; logSearch.type="text"; logSearch.placeholder="Filter";
  logSearch.setAttribute("autocorrect","off"); logSearch.setAttribute("autocapitalize","off"); logSearch.spellcheck=false;
  logSearch.addEventListener("input",()=>{ST.logSearch=logSearch.value.toLowerCase();renderLogs();});
  const filterField = el("div", "mdt-con-filter-field");
  filterField.append(svg(["C11,11,8", "M21 21l-4.35-4.35"]), logSearch);
  conTB.appendChild(filterField);

  /* Default levels dropdown */
  const levelsBtn = el("select"); levelsBtn.id="mdt-con-levels"; levelsBtn.title="Log levels";
  [["all","Default levels"],["verbose","Verbose"],["info","Info"],["warn","Warnings"],["error","Errors"]].forEach(([v,l])=>{
    const opt=el("option"); opt.value=v; opt.textContent=l; levelsBtn.appendChild(opt);
  });
  levelsBtn.addEventListener("change",()=>{ST.logFilter=levelsBtn.value;renderLogs();});
  conTB.appendChild(levelsBtn);

  conTB.appendChild(el("div","mdt-con-sep"));

  /* Settings gear */
  const settingsBtn = el("button","mdt-con-tbtn"); settingsBtn.title="Console settings";
  settingsBtn.appendChild(svg(["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z","M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"]));
  conSettings.setAttribute("aria-label", "Console settings");
  settingsBtn.setAttribute("aria-controls", conSettings.id);
  settingsBtn.setAttribute("aria-expanded", "false");
  settingsBtn.addEventListener("click", () => {
    const open = conSettings.classList.toggle("open");
    settingsBtn.classList.toggle("on", open);
    settingsBtn.setAttribute("aria-expanded", String(open));
  });
  conTB.appendChild(settingsBtn);

  /* Export */
  const expBtn = el("button","mdt-con-tbtn"); expBtn.title="Export log";
  expBtn.appendChild(svg(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"]));
  expBtn.addEventListener("click",function(){
    HOOKS?.flush();
    dlText("console-" + location.hostname + ".log", ST.logs.map(function(l){ return "[" + fmtTime(l.ts) + "][" + l.type.toUpperCase() + "] " + (l.count > 1 ? "(" + l.count + "\u00d7) " : "") + (SET.maskCredentials ? maskText(l.text || "") : l.text || "") + (l.src ? "  (" + l.src.label + ")" : "") + (l.stk ? "\n" + (SET.maskCredentials ? maskText(l.stk) : l.stk) : ""); }).join("\n"));
  });
  conTB.appendChild(expBtn);

  /* Log wrap */
  const logWrap = el("div"); logWrap.id="mdt-logwrap"; conOuter.appendChild(logWrap);
  // REPL — integrated inline Chrome-style
  const replWrap = el("div"); replWrap.id="mdt-replwrap";
  const acPop = el("div"); acPop.id="mdt-ac"; replWrap.appendChild(acPop);
  /* > prompt — same style as Chrome DevTools */
  const replPfx = el("div"); replPfx.id="mdt-replpfx"; replPfx.textContent="›"; replWrap.appendChild(replPfx);
  /* Editor: coloured copy underneath, transparent textarea on top (same grid cell, same metrics) */
  const replEd = el("div"); replEd.id="mdt-repl-ed";
  const replHL = el("pre"); replHL.id="mdt-repl-hl"; replHL.setAttribute("aria-hidden","true"); replEd.appendChild(replHL);
  const replEl = el("textarea"); replEl.id="mdt-repl"; replEl.rows=1;
  replEl.placeholder=""; replEl.setAttribute("aria-label","Console prompt"); replEl.wrap="soft";
  replEl.setAttribute("autocorrect","off"); replEl.setAttribute("autocapitalize","off"); replEl.setAttribute("autocomplete","off"); replEl.spellcheck=false;
  replEd.appendChild(replEl);
  replWrap.appendChild(replEd);
  /* Run button only on mobile */
  const replRun = el("button"); replRun.id="mdt-replrun"; replRun.title="Run"; replRun.setAttribute("aria-label","Run");
  replRun.appendChild(svg(["M7 4.5v15l12-7.5z"])); replRun.addEventListener("mousedown",function(e){e.preventDefault();}); replRun.addEventListener("click",runREPL); replWrap.appendChild(replRun);
  /* Eager evaluation preview, under the prompt */
  const replPrev = el("div"); replPrev.id="mdt-repl-prev"; replPrev.style.display="none"; replWrap.appendChild(replPrev);
  /* Key row, phones only */
  const replKeys = el("div"); replKeys.id="mdt-keys"; replWrap.appendChild(replKeys);
  conOuter.appendChild(replWrap);

  /* ══════════════════════════════════════════════════════════════
     SOURCES PANEL
  ══════════════════════════════════════════════════════════════ */
  const pSources = el("div","mdt-panel"); pSources.id="p-sources"; panelsEl.appendChild(pSources);
  const srcOuter = el("div"); srcOuter.id="mdt-src-outer"; pSources.appendChild(srcOuter);

  // Sub-tabs: Page / Snippets / Workspace
  const srcSubtabs = el("div"); srcSubtabs.id="mdt-src-subtabs"; srcOuter.appendChild(srcSubtabs);
  const srcTools = el("div"); srcTools.id = "mdt-src-tools"; srcSubtabs.appendChild(srcTools);
  const srcTabPage  = el("button","mdt-src-stab on");  srcTabPage.textContent="Page";     srcTools.appendChild(srcTabPage);
  const srcTabSnip  = el("button","mdt-src-stab");     srcTabSnip.textContent="Snippets";  srcTools.appendChild(srcTabSnip);
  const srcTabWs    = el("button","mdt-src-stab");     srcTabWs.textContent="Workspace";   srcTools.appendChild(srcTabWs);
  let sourceNavMode = "page";
  const srcTabMore  = el("button"); srcTabMore.id="mdt-src-stab-more"; srcTabMore.textContent="»"; srcSubtabs.appendChild(srcTabMore);
  srcTabMore.hidden = true;
  function syncSourceTools() {
    srcTabMore.hidden = srcTools.scrollWidth <= srcSubtabs.clientWidth - 8;
    const atEnd = srcTools.scrollLeft + srcTools.clientWidth >= srcTools.scrollWidth - 1;
    srcTabMore.textContent = atEnd ? "«" : "»";
    srcTabMore.title = atEnd ? "Back to first Sources controls" : "Show more Sources controls";
    srcTabMore.setAttribute("aria-label", srcTabMore.title);
  }
  srcTabMore.addEventListener("click", () => {
    const end = srcTools.scrollWidth - srcTools.clientWidth;
    srcTools.scrollLeft = srcTools.scrollLeft >= end - 1 ? 0 : end;
    syncSourceTools();
  });
  srcTools.addEventListener("scroll", syncSourceTools, { passive: true });
  new ResizeObserver(syncSourceTools).observe(srcSubtabs);
  srcTabPage.addEventListener("click", () => { showSourceNavigator("page"); collectSources(); });
  srcTabSnip.addEventListener("click", showSnippetsNav);
  srcTabWs.addEventListener("click", showWorkspaceNav);

  // Mobile toggle bar — always shown on mobile
  const srcMobileBar = el("div"); srcMobileBar.id="mdt-src-mobile-bar"; srcOuter.appendChild(srcMobileBar);
  // Files toggle
  const srcNavToggle = el("button","mdt-src-mob-btn"+(ST.srcNavCollapsed?"":" on"));
  srcNavToggle.appendChild(tx("📁 Files")); srcMobileBar.appendChild(srcNavToggle);
  // Snippets shortcut on mobile
  const srcSnipToggle = el("button","mdt-src-mob-btn");
  srcSnipToggle.appendChild(tx("📝 Snippets")); srcMobileBar.appendChild(srcSnipToggle);
  srcSnipToggle.addEventListener("click", showSnippetsNav);
  // Debugger toggle
  const srcDbgToggle = el("button","mdt-src-mob-btn"+(ST.srcDbgCollapsed?"":" on"));
  srcDbgToggle.appendChild(tx("🐛 Debugger")); srcMobileBar.appendChild(srcDbgToggle);
  // Beautify toggle (mobile-friendly duplicate of the "{ }" button in the status bar)
  const srcPrettyMobBtn = el("button","mdt-src-mob-btn"+(ST.srcPrettyPrint?" on":""));
  srcPrettyMobBtn.appendChild(tx("{ } Beautify")); srcMobileBar.appendChild(srcPrettyMobBtn);

  // Three-column layout
  const srcSplit = el("div"); srcSplit.id="mdt-src-split"; srcOuter.appendChild(srcSplit);

  // LEFT — File Navigator
  const srcNav = el("div"); srcNav.id="mdt-src-nav";
  if (ST.srcNavCollapsed) srcNav.classList.add("collapsed");
  srcSplit.appendChild(srcNav);

  // CENTER — Editor
  const srcEditorWrap = el("div"); srcEditorWrap.id="mdt-src-editor-wrap"; srcSplit.appendChild(srcEditorWrap);
  // File tabs
  const srcFileTabs = el("div"); srcFileTabs.id="mdt-src-filetabs"; srcEditorWrap.appendChild(srcFileTabs);
  // Editor
  const srcEditorEl = el("div"); srcEditorEl.id="mdt-src-editor"; srcEditorWrap.appendChild(srcEditorEl);
  const srcCode = el("div"); srcCode.id="mdt-src-code"; srcEditorEl.appendChild(srcCode);
  // Status bar
  const srcStatusbar = el("div"); srcStatusbar.id="mdt-src-statusbar"; srcEditorWrap.appendChild(srcStatusbar);
  const sbLeft = el("div"); sbLeft.className="sb-left"; srcStatusbar.appendChild(sbLeft);
  const srcPrettyBtn = el("button"); srcPrettyBtn.id="mdt-src-prettybtn"; srcPrettyBtn.textContent="{ }"; sbLeft.appendChild(srcPrettyBtn);
  const sbRight = el("div"); sbRight.className="sb-right"; srcStatusbar.appendChild(sbRight);
  const sbCtrlEnter = sp(null,"▶ Ctrl+Enter"); sbCtrlEnter.style.cssText="opacity:.7"; sbRight.appendChild(sbCtrlEnter);
  const sbCoverage = sp(null,"Coverage: n/a"); sbRight.appendChild(sbCoverage);

  // RIGHT — Debugger Sidebar
  const srcDbg = el("div"); srcDbg.id="mdt-src-dbg";
  if (ST.srcDbgCollapsed) srcDbg.classList.add("collapsed");
  srcSplit.appendChild(srcDbg);

  /* Firefox WebExtensions have no API to pause JavaScript (Chrome's
     chrome.debugger does not exist in Firefox). Instead of fake pause/step
     buttons, this sidebar offers tools that observe without stopping. */
  const dbgInfo = el("div"); dbgInfo.id = "mdt-dbg-status";
  dbgInfo.textContent = "Observe without pausing: live watch expressions, logpoints on requests, DOM changes and events. "
    + "For breakpoints and stepping on iPhone, connect to Safari Web Inspector on a Mac.";
  srcDbg.appendChild(dbgInfo);

  // Debugger sections
  function makeDbgSection(title, bodyBuilder) {
    const sec = el("div","mdt-dbg-sec");
    const hdr = el("div","mdt-dbg-sec-hdr");
    const arr = el("div","mdt-dbg-arrow open"); arr.textContent="▶"; hdr.appendChild(arr);
    const ttl = el("div","mdt-dbg-sec-title"); ttl.textContent=title; hdr.appendChild(ttl);
    const body = el("div","mdt-dbg-sec-body open");
    bodyBuilder(body, hdr);
    hdr.addEventListener("click",()=>{ const open=body.classList.toggle("open"); arr.classList.toggle("open",open); });
    sec.appendChild(hdr); sec.appendChild(body);
    srcDbg.appendChild(sec);
    return {sec,body};
  }
  function addRowInput(body, before, placeholder, onAdd) {
    const inp = el("input","mdt-tbinput"); inp.placeholder = placeholder; inp.style.cssText="width:calc(100% - 20px);margin:4px 10px;height:26px;";
    inp.spellcheck = false; inp.setAttribute("autocapitalize","off");
    body.insertBefore(inp, before); inp.focus();
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { const v = inp.value.trim(); if (v) onAdd(v); inp.remove(); } if (e.key === "Escape") inp.remove(); });
    inp.addEventListener("blur", function () { setTimeout(function () { inp.remove(); }, 150); });
  }
  function addLink(body, label, onClick) {
    const add = el("div","mdt-dbg-watch-add");
    const plus = el("span"); plus.style.cssText="font-size:14px;color:var(--acc);line-height:1"; plus.textContent="+";
    add.appendChild(plus); add.appendChild(sp(null, " " + label));
    add.addEventListener("click", function () { onClick(add); });
    body.appendChild(add);
    return add;
  }

  /* ── Watch (live) ── */
  ST.watches = [];
  let watchBody = null, watchAdd = null, _watchT = null;
  makeDbgSection("Watch", function (body, hdr) {
    watchBody = body;
    const rf = el("button","mdt-dbg-ctrl"); rf.title = "Refresh"; rf.textContent = "↻";
    rf.addEventListener("click", function (e) { e.stopPropagation(); refreshWatches(); });
    hdr.appendChild(rf);
    watchAdd = addLink(body, "Add watch expression", function (add) {
      addRowInput(body, add, "Expression, e.g. location.href", function (v) { ST.watches.push({ expr: v }); SET.watches = ST.watches.map(function (w) { return w.expr; }); saveSettings(); renderWatches(); });
    });
  });
  function renderWatches() {
    if (!watchBody) return;
    watchBody.querySelectorAll(".mdt-watch-row").forEach(function (r) { r.remove(); });
    ST.watches.forEach(function (w, i) {
      const row = el("div","mdt-dbg-bp-item mdt-watch-row");
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = w.expr + ": "; row.appendChild(lbl);
      const val = el("div","mdt-watch-val"); w.el = val; row.appendChild(val);
      const rm = el("span"); rm.textContent="✕"; rm.style.cssText="color:var(--dim);cursor:pointer;padding:0 6px;";
      rm.addEventListener("click", function () { ST.watches.splice(i, 1); SET.watches = ST.watches.map(function (x) { return x.expr; }); saveSettings(); renderWatches(); });
      row.appendChild(rm);
      watchBody.insertBefore(row, watchAdd);
    });
    refreshWatches();
  }
  function refreshWatches() {
    ST.watches.forEach(function (w) {
      if (!w.el) return;
      evaluate(w.expr).then(function (r) {
        w.el.textContent = "";
        if (r.ok) w.el.appendChild(INS ? INS.render(r.value, {}) : tx(String(r.value)));
        else w.el.appendChild(sp("mdt-i-err", "<" + errText(r.error) + ">"));
      });
    });
  }
  function watchLoop() {
    clearTimeout(_watchT);
    if (ST.watches.length && panelShown("sources") && !ST.srcDbgCollapsed && visible) refreshWatches();
    _watchT = setTimeout(watchLoop, 1500);
  }
  setTimeout(watchLoop, 1500);

  /* ── Line bookmarks (the gutter "breakpoints") ── */
  const {body:bpBody} = makeDbgSection("Line bookmarks", body => {
    const empty = el("div","mdt-dbg-empty"); empty.textContent="Tap a line number to bookmark it"; body.appendChild(empty);
  });

  /* ── XHR/fetch logpoints ── */
  ST.xhrLogpoints = [];
  let xhrBody = null, xhrAdd = null;
  makeDbgSection("XHR/fetch logpoints", function (body) {
    xhrBody = body;
    xhrAdd = addLink(body, "Log requests whose URL contains…", function (add) {
      addRowInput(body, add, "URL contains (* = any)", function (v) { ST.xhrLogpoints.push(v === "*" ? "" : v); renderXhrLogpoints(); });
    });
  });
  function renderXhrLogpoints() {
    xhrBody.querySelectorAll(".mdt-xlp").forEach(function (r) { r.remove(); });
    ST.xhrLogpoints.forEach(function (p, i) {
      const row = el("div","mdt-dbg-bp-item mdt-xlp");
      row.appendChild(el("div","mdt-dbg-bp-cb checked"));
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = p ? "URL contains “" + p + "”" : "Any XHR/fetch"; row.appendChild(lbl);
      const rm = el("span"); rm.textContent="✕"; rm.style.cssText="color:var(--dim);cursor:pointer;padding:0 6px;";
      rm.addEventListener("click", function () { ST.xhrLogpoints.splice(i, 1); renderXhrLogpoints(); });
      row.appendChild(rm);
      xhrBody.insertBefore(row, xhrAdd);
    });
  }
  function checkXhrLogpoints(n) {
    if (!ST.xhrLogpoints.length || !["xhr", "fetch"].includes(n.type) || n._lp || n.historical) return;
    const hit = ST.xhrLogpoints.some(function (p) { return !p || n.url.indexOf(p) >= 0; });
    if (!hit) return;
    n._lp = true;
    const display = networkDisplay(n);
    logMsg("warn", "⏸ XHR/fetch logpoint: " + (n.method || "") + " " + display.url + (display.originUrl ? "  (from " + display.originUrl + ")" : ""));
  }

  /* ── DOM change logpoints ── */
  const domWatchers = [];
  let domBpBody = null, domBpAdd = null;
  makeDbgSection("DOM change logpoints", function (body) {
    domBpBody = body;
    domBpAdd = addLink(body, "Watch the selected element ($0)…", function () {
      if (!ST.domSel) { toast("Select an element in the Elements panel first"); return; }
      addDomWatcher(ST.domSel, ["subtree", "attributes", "removal"]);
    });
  });
  function addDomWatcher(node, kinds) {
    const label = "<" + node.localName + (node.id ? "#" + node.id : "") + ">";
    const mo = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === "attributes" && kinds.indexOf("attributes") >= 0)
          logMsg("warn", "⏸ DOM logpoint " + label + ": attribute “" + m.attributeName + "” changed" + (m.oldValue != null ? " (was “" + m.oldValue + "”)" : ""));
        else if (m.type === "childList" && kinds.indexOf("subtree") >= 0)
          logMsg("warn", "⏸ DOM logpoint " + label + ": subtree changed (+" + m.addedNodes.length + " / −" + m.removedNodes.length + " nodes in <" + (m.target.localName || "node") + ">)");
        else if (m.type === "characterData" && kinds.indexOf("subtree") >= 0)
          logMsg("warn", "⏸ DOM logpoint " + label + ": text changed");
      });
      if (kinds.indexOf("removal") >= 0 && !node.isConnected) { logMsg("warn", "⏸ DOM logpoint " + label + ": node removed from the document"); }
    });
    const removalMo = new MutationObserver(() => {
      if (!node.isConnected) {
        logMsg("warn", "⏸ DOM logpoint " + label + ": node removed");
        removalMo.disconnect();
        mo.disconnect();
      }
    });
    const w = { node, mo, removalMo, label,
      observe() {
        if (!node.isConnected) return;
        mo.observe(node, { attributes: kinds.includes("attributes"), attributeOldValue: kinds.includes("attributes"),
          childList: kinds.includes("subtree"), subtree: true, characterData: kinds.includes("subtree") });
        if (kinds.includes("removal")) removalMo.observe(document.documentElement, { childList: true, subtree: true });
      },
    };
    w.observe();
    domWatchers.push(w);
    const row = el("div","mdt-dbg-bp-item");
    row.appendChild(el("div","mdt-dbg-bp-cb checked"));
    const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = label + " — subtree, attributes, removal"; row.appendChild(lbl);
    lbl.addEventListener("mouseenter", function () { highlightNode(node); });
    lbl.addEventListener("mouseleave", function () { highlightNode(null); });
    const rm = el("span"); rm.textContent="✕"; rm.style.cssText="color:var(--dim);cursor:pointer;padding:0 6px;";
    rm.addEventListener("click", function () { mo.disconnect(); if (removalMo) removalMo.disconnect(); domWatchers.splice(domWatchers.indexOf(w), 1); row.remove(); });
    row.appendChild(rm);
    domBpBody.insertBefore(row, domBpAdd);
    logMsg("info", "Watching DOM changes on " + label);
  }

  /* ── Event logpoints ── */
  const EVENT_CATS = {
    "Mouse": ["click","dblclick","mousedown","mouseup","contextmenu","wheel"],
    "Pointer": ["pointerdown","pointerup","pointercancel"],
    "Touch": ["touchstart","touchend","touchcancel"],
    "Keyboard": ["keydown","keyup"],
    "Form / Control": ["input","change","submit","reset","focus","blur","select","invalid"],
    "Clipboard": ["copy","cut","paste"],
    "Drag & drop": ["dragstart","dragend","drop"],
    "Load": ["load","DOMContentLoaded","beforeunload","pagehide","visibilitychange","hashchange","popstate"],
    "Media": ["play","pause","ended","error","seeked","volumechange"],
    "Animation": ["animationstart","animationend","transitionend"],
    "Scroll / Resize": ["scroll","resize"]
  };
  const _evLog = function (ev) {
    const t = ev.target;
    if (closed || t?.closest?.(glowSurfaceSelector)) return;
    const lbl = t && t.nodeType === 1 ? "<" + t.localName + (t.id ? "#" + t.id : "") + ">" : t === document ? "document" : "window";
    addLog({ type: "log", msg: "⏸ Event logpoint: " + ev.type + " on " + lbl, args: undefined });
  };
  const activeEventCats = new Set();
  let eventScope;
  function applyEventLogpoints() {
    eventScope?.abort();
    eventScope = new AbortController();
    const names = new Set([...activeEventCats].flatMap(category => EVENT_CATS[category]));
    for (const name of names) addEventListener(name, _evLog, { capture: true, passive: true, signal: eventScope.signal });
  }
  function suspendDebuggerCapture() {
    eventScope?.abort();
    for (const watcher of domWatchers) {
      watcher.mo.disconnect();
      watcher.removalMo?.disconnect();
    }
    for (const [node, { fn, list }] of _monitored) for (const type of list) {
      node.removeEventListener(type, fn, true);
    }
  }
  function resumeDebuggerCapture() {
    if (activeEventCats.size) applyEventLogpoints();
    for (const watcher of domWatchers) watcher.observe();
    for (const [node, { fn, list }] of _monitored) for (const type of list) {
      node.addEventListener(type, fn, { capture: true, passive: true });
    }
  }
  makeDbgSection("Event logpoints", function (body) {
    Object.keys(EVENT_CATS).forEach(function (cat) {
      const r = el("button","mdt-dbg-bp-item");
      r.setAttribute("role", "checkbox");
      r.setAttribute("aria-checked", "false");
      const cb = el("div","mdt-dbg-bp-cb"); r.appendChild(cb);
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = cat; lbl.title = EVENT_CATS[cat].join(", "); r.appendChild(lbl);
      r.addEventListener("click", function () {
        const on = !cb.classList.contains("checked");
        cb.classList.toggle("checked", on);
        if (on) activeEventCats.add(cat); else activeEventCats.delete(cat);
        r.setAttribute("aria-checked", String(on));
        applyEventLogpoints();
      });
      body.appendChild(r);
    });
  });

  /* ── Global listeners (window & document) ── */
  let globalBody = null;
  makeDbgSection("Global listeners", function (body, hdr) {
    globalBody = body;
    const rf = el("button","mdt-dbg-ctrl"); rf.title = "Refresh"; rf.textContent = "↻";
    rf.addEventListener("click", function (e) { e.stopPropagation(); renderGlobalListeners(); });
    hdr.appendChild(rf);
    body.appendChild(el("div","mdt-dbg-empty")).textContent = "Tap ↻ to list";
  });
  function renderGlobalListeners() {
    globalBody.textContent = "";
    if (!HOOKS || !HOOKS.listenerTracking) { globalBody.appendChild(el("div","mdt-dbg-empty")).textContent = "Listener tracking unavailable"; return; }
    let n = 0;
    [[window, "window"], [document, "document"]].forEach(function (p) {
      (HOOKS.listenersFor(p[0]) || []).forEach(function (r) {
        n++;
        const row = el("div","mdt-dbg-bp-item");
        const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = p[1] + " · " + r.type + (r.capture ? " (capture)" : ""); row.appendChild(lbl);
        const loc = srcFromStack(r.where);
        if (loc) { const l = sp("mdt-dbg-bp-loc", loc.label); l.style.cursor = "pointer"; l.addEventListener("click", function () { openSourceAt(loc.url, loc.line); }); row.appendChild(l); }
        globalBody.appendChild(row);
      });
    });
    if (!n) globalBody.appendChild(el("div","mdt-dbg-empty")).textContent = "No listeners on window/document";
  }

  /* ── CSP violations ── */
  let cspBody = null;
  makeDbgSection("CSP violations", function (body) {
    cspBody = body;
    body.appendChild(el("div","mdt-dbg-empty")).textContent = "No CSP violations";
  });
  function renderCspList() {
    if (!cspBody) return;
    cspBody.textContent = "";
    if (!ST.cspViolations.length) { cspBody.appendChild(el("div","mdt-dbg-empty")).textContent = "No CSP violations"; return; }
    ST.cspViolations.slice(-50).reverse().forEach(function (v) {
      const row = el("div","mdt-dbg-bp-item");
      const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = v.directive + " → " + (v.blocked || "inline"); lbl.title = v.sample || ""; row.appendChild(lbl);
      if (v.file) { const loc = sp("mdt-dbg-bp-loc", (v.file.split("/").pop() || v.file) + ":" + v.line); row.appendChild(loc); }
      cspBody.appendChild(row);
    });
  }

  // Mobile toggle handlers
  function setSourceNavigatorOpen(open) {
    ST.srcNavCollapsed = !open;
    srcNav.classList.toggle("collapsed", !open);
    srcNavToggle.classList.toggle("on", open);
    srcNavToggle.setAttribute("aria-expanded", String(open));
  }
  function showSourceNavigator(mode) {
    if (mode !== sourceNavMode) {
      sourceNavMode = mode;
      srcNav.replaceChildren();
      srcNav.style.removeProperty("height");
    }
    for (const [id, button] of [["page", srcTabPage], ["snippets", srcTabSnip], ["workspace", srcTabWs]]) {
      button.classList.toggle("on", mode === id);
    }
    setSourceNavigatorOpen(true);
  }
  srcNavToggle.addEventListener("click", () => {
    setSourceNavigatorOpen(ST.srcNavCollapsed);
    if (!ST.srcNavCollapsed && sourceNavMode === "page") collectSources();
  });
  srcDbgToggle.addEventListener("click",()=>{
    ST.srcDbgCollapsed = !ST.srcDbgCollapsed;
    srcDbg.classList.toggle("collapsed",ST.srcDbgCollapsed);
    srcDbgToggle.classList.toggle("on",!ST.srcDbgCollapsed);
  });

  // Pretty print — keeps the status-bar button and the mobile-bar button in sync
  function togglePretty() {
    const f = ST.srcActiveTab;
    if (!f || f.isSnippet || f.isWorkspace || !["js", "css", "html"].includes(f.type)) return;
    ST.srcPrettyPrint = !ST.srcPrettyPrint;
    srcPrettyBtn.style.color = ST.srcPrettyPrint ? "var(--glow-status-active, var(--acc))" : "#fff";
    srcPrettyBtn.textContent = ST.srcPrettyPrint ? "{ } ✓" : "{ }";
    srcPrettyMobBtn.classList.toggle("on", ST.srcPrettyPrint);
    /* 4.4: re-render from the cache (no new download) and keep the reading position */
    const max = srcEditorEl.scrollHeight - srcEditorEl.clientHeight;
    const frac = max > 0 ? srcEditorEl.scrollTop / max : 0;
    if (Object.hasOwn(ST.srcCache, f.url)) {
      renderSrcCode(ST.srcCache[f.url], f.type, f.url); updateStatusBar(f);
      const m2 = srcEditorEl.scrollHeight - srcEditorEl.clientHeight;
      if (frac > 0 && m2 > 0) { srcEditorEl.scrollTop = Math.round(frac * m2); paintSrc(); }
    } else loadSrcFile(f, true);
  }
  function updateSourceControls() {
    const file = ST.srcActiveTab;
    const pretty = Boolean(file && !file.isSnippet && !file.isWorkspace && ["js", "css", "html"].includes(file.type));
    srcPrettyBtn.disabled = srcPrettyMobBtn.disabled = !pretty;
    srcPrettyMobBtn.title = pretty ? "Toggle formatting" : "Select a page script, stylesheet, or HTML file to format";
    srcFindBtn.disabled = !file;
    if (!file) srcFindBar.classList.remove("on");
    srcFindInfo.textContent = "";
    sbCtrlEnter.hidden = !file?.isSnippet;
  }
  srcPrettyBtn.addEventListener("click", togglePretty);
  srcPrettyMobBtn.addEventListener("click", togglePretty);

  /* ── Find bar (Ctrl+F in Sources) ── */
  const srcFindBar = el("div", "mdt-src-findbar");
  const srcFindInp = el("input", "mdt-tbinput"); srcFindInp.placeholder = "Find in file"; srcFindInp.spellcheck = false; srcFindInp.setAttribute("autocapitalize", "off");
  const srcFindInfo = sp("mdt-src-findinfo", "");
  const srcFindPrev = el("button", "mdt-chip"); srcFindPrev.textContent = "↑";
  const srcFindNext = el("button", "mdt-chip"); srcFindNext.textContent = "↓";
  const srcFindClose = el("button", "mdt-chip"); srcFindClose.textContent = "✕";
  srcFindPrev.setAttribute("aria-label", "Previous match");
  srcFindNext.setAttribute("aria-label", "Next match");
  srcFindClose.setAttribute("aria-label", "Close find");
  [srcFindInp, srcFindInfo, srcFindPrev, srcFindNext, srcFindClose].forEach(function (n) { srcFindBar.appendChild(n); });
  srcEditorWrap.insertBefore(srcFindBar, srcEditorEl);
  function doFind(back) {
    const r = findInSource(srcFindInp.value, back);
    srcFindInfo.textContent = srcFindInp.value ? (r ? r.n + "/" + r.of : "0 results") : "";
  }
  srcFindInp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); doFind(e.shiftKey); } if (e.key === "Escape") srcFindBar.classList.remove("on"); });
  srcFindPrev.addEventListener("click", function () { doFind(true); });
  srcFindNext.addEventListener("click", function () { doFind(false); });
  srcFindClose.addEventListener("click", function () { srcFindBar.classList.remove("on"); });
  function openFind() { if (!ST.srcActiveTab) return; srcFindBar.classList.add("on"); srcFindInp.focus(); srcFindInp.select(); }
  pSources.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") { e.preventDefault(); openFind(); } });
  const srcFindBtn = el("button", "mdt-src-stab mdt-src-tool"); srcFindBtn.textContent = "🔍"; srcFindBtn.title = "Find in file (Ctrl+F)";
  srcFindBtn.addEventListener("click", openFind);
  srcTools.appendChild(srcFindBtn);
  const srcZipBtn = el("button", "mdt-src-stab mdt-src-tool"); srcZipBtn.textContent = "⬇ .zip"; srcZipBtn.title = "Download all page sources (HTML, JS, CSS) as a .zip";
  let sourceArchive;
  srcZipBtn.addEventListener("click", () => {
    if (sourceArchive) {
      offerSourceArchive(sourceArchive);
      sourceArchive = null;
      srcZipBtn.textContent = "⬇ .zip";
      return;
    }
    downloadAllSources();
  });
  srcTools.appendChild(srcZipBtn);
  updateSourceControls();

  /* ── Save all sources as a .zip (store method, no dependencies) ── */
  const _crcTable = (function () { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = _crcTable[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function makeZip(files) {
    const enc = new TextEncoder(); const parts = []; const central = []; let offset = 0;
    const d = new Date(); const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      const name = enc.encode(f.name), data = f.data, crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    const cdSize = central.reduce(function (n, p) { return n + p.length; }, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [new Uint8Array(end.buffer)]), { type: "application/zip" });
  }
  function zipPath(url, isDoc) {
    try {
      const u = new URL(url);
      let p = u.pathname;
      if (isDoc || p.endsWith("/")) p = p.replace(/\/?$/, "/") + (isDoc && !/\.[a-z0-9]+$/i.test(u.pathname) ? "index.html" : "");
      if (isDoc && /\.[a-z0-9]+$/i.test(u.pathname)) p = u.pathname;
      p = (u.hostname + p).replace(/[^\w.\-\/]/g, "_").replace(/\/+/g, "/").replace(/\/$/, "/index");
      return p;
    } catch (e) { return "file_" + Math.random().toString(36).slice(2); }
  }
  function downloadAllSources() {
    srcZipBtn.disabled = true;
    collectSources();
    const files = ST.srcFiles.filter(function (f) { return !f.isSnippet && !f.isWorkspace; });
    toast("Packing " + files.length + " files…");
    const enc = new TextEncoder(); const used = new Set(); const out = [];
    let i = 0, skipped = 0;
    const next = function () {
      if (i >= files.length) {
        const inline = Array.from(document.querySelectorAll("style")).map(function (s) { return s.textContent; }).filter(Boolean);
        if (inline.length) out.push({ name: location.hostname + "/_inline-styles.css", data: enc.encode(inline.join("\n\n/* ---- */\n\n")) });
        const scripts = Array.from(document.querySelectorAll("script:not([src])")).map(function (s) { return s.textContent; }).filter(Boolean);
        if (scripts.length) out.push({ name: location.hostname + "/_inline-scripts.js", data: enc.encode(scripts.join("\n\n/* ---- */\n\n")) });
        out.push({ name: location.hostname + "/_dom-snapshot.html", data: enc.encode(pageSnapshot()) });
        srcZipBtn.disabled = false;
        const archive = { blob: makeZip(out), name: location.hostname.replace(/[^\w.-]/g, "_") + "-sources.zip" };
        if (navigator.userActivation?.isActive === false) {
          sourceArchive = archive;
          srcZipBtn.textContent = "Save .zip";
          toast("Archive ready. Tap Save .zip" + (skipped ? " · " + skipped + " unavailable" : ""));
        } else {
          offerSourceArchive(archive);
          toast("Download requested for " + out.length + " files" + (skipped ? " · " + skipped + " unavailable" : ""));
        }
        return;
      }
      const f = files[i++];
      const p = ST.srcCache[f.url] != null ? Promise.resolve(ST.srcCache[f.url])
        : modules.network.fetch(f.url, { cache: "force-cache", credentials: mdtCred(f.url) }).then(r => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text();
        });
      p.then(function (txt) {
        let name = zipPath(f.url, f.isDoc);
        while (used.has(name)) name = name.replace(/(\.\w+)?$/, "_" + used.size + "$1");
        used.add(name);
        out.push({ name: name, data: enc.encode(txt) });
      }).catch(() => { skipped++; }).then(next);
    };
    next();
  }
  function offerSourceArchive({ blob, name }) {
    const link = el("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = name;
    document.documentElement.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ── Network panel ── */
  const pNetwork = el("div","mdt-panel"); pNetwork.id="p-network"; panelsEl.appendChild(pNetwork);
  const netTB = el("div","mdt-toolbar");
  const netClr = el("button","mdt-tbtn"); netClr.title="Clear network log"; netClr.appendChild(svg(["M3 6h18","M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]));
  netClr.addEventListener("click",function(){
    ST.net=[]; ST.netById.clear(); ST.netCount=0; networkRevision++; closeNetDetail(); _netNeedFull=true;
    updateBadges(); renderNet(); netDetail.classList.remove("on");
    try { glowRuntime.send({ action: "clearNet" }).catch(function(){}); } catch(e) {}
  });
  netTB.appendChild(netClr);
  const netSearch = el("input","mdt-tbinput"); netSearch.type="text"; netSearch.placeholder="Filter  (status:404  method:post  domain:x  -exclude)";
  netSearch.setAttribute("autocapitalize","off"); netSearch.spellcheck=false;
  netSearch.addEventListener("input", function () {
    ST.netFilter = netSearch.value.toLowerCase().trim();
    _netTokens = ST.netFilter.match(/(?:[^\s"]+|"[^"]*")+/g)?.map(token => token.replace(/"/g, "")) || [];
    _netNeedFull = true;
    schedNet();
  }); netTB.appendChild(netSearch);
  const netPreserveLbl = el("label","mdt-net-preserve"); const netPreserve = el("input"); netPreserve.type="checkbox"; netPreserve.title="Save request metadata in this tab’s site storage across reloads";
  netPreserve.addEventListener("change",function(){ SET.preserveNet = netPreserve.checked; saveSettings(); try { glowRuntime.send({ action: "setPreserve", preserveNet: netPreserve.checked }).catch(function(){}); } catch(e) {} });
  netPreserveLbl.appendChild(netPreserve); netPreserveLbl.appendChild(tx(" Preserve log")); netTB.appendChild(netPreserveLbl);
  const maskButton = el("button", "mdt-chip");
  maskButton.textContent = "Mask";
  maskButton.title = "Mask common credentials in network, storage, and exported logs";
  maskButton.setAttribute("aria-pressed", "false");
  maskButton.addEventListener("click", () => { setMask(!SET.maskCredentials); saveSettings(); });
  netTB.appendChild(maskButton);
  const netExp = el("button","mdt-tbtn"); netExp.title="Export HAR"; netExp.appendChild(svg(["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"])); netExp.addEventListener("click",exportHAR); netTB.appendChild(netExp);
  const compareHarButton = el("button", "mdt-chip");
  compareHarButton.textContent = "Compare HAR";
  compareHarButton.title = "Compare a local HAR file with the current capture";
  compareHarButton.addEventListener("click", openHarComparison);
  netTB.append(compareHarButton);
  const bodyBudget = el("select", "mdt-chip");
  bodyBudget.setAttribute("aria-label", "Response body cache limit");
  bodyBudget.title = "Response body cache limit";
  for (const size of [1, 2, 4]) {
    const option = el("option");
    option.value = String(size);
    option.textContent = size + " MiB bodies";
    bodyBudget.append(option);
  }
  const savedBudget = readSession("glow:network-body-budget", 2);
  bodyBudget.value = [1, 2, 4].includes(savedBudget) ? String(savedBudget) : "2";
  modules.network.setBodyBudget(Number(bodyBudget.value));
  bodyBudget.addEventListener("change", () => {
    modules.network.setBodyBudget(Number(bodyBudget.value));
    writeSession("glow:network-body-budget", Number(bodyBudget.value));
  });
  netTB.appendChild(bodyBudget);
  pNetwork.appendChild(netTB);
  const netChips = el("div","mdt-toolbar mdt-net-chips");
  [["all","All"],["xhr","Fetch/XHR"],["doc","Doc"],["css","CSS"],["script","JS"],["font","Font"],["img","Img"],["media","Media"],["ws","WS"],["sse","SSE"],["beacon","Beacon"],["form","Form"],["other","Other"]].forEach(function(p){
    const b = el("button","mdt-chip"+(p[0]==="all"?" on":"")); b.textContent=p[1]; b.dataset.t=p[0];
    b.addEventListener("click",function(){ ST.netTypeFilter=p[0]; netChips.querySelectorAll(".mdt-chip").forEach(function(x){ x.classList.toggle("on",x.dataset.t===p[0]); }); _netNeedFull=true; renderNet(); });
    netChips.appendChild(b);
  });
  pNetwork.appendChild(netChips);
  const netHdr = el("div","mdt-net-hdr");
  ["","Method","Status","Name","Type","Size","Time"].forEach(h=>{ const s=el("span");s.textContent=h;netHdr.appendChild(s); });
  pNetwork.appendChild(netHdr);
  const netList = el("div"); netList.id="mdt-net-list"; pNetwork.appendChild(netList);
  const netSummary = el("div","mdt-net-summary"); pNetwork.appendChild(netSummary);
  const netDetail = el("div"); netDetail.id="mdt-net-detail";
  const netDetTabs = el("div"); netDetTabs.id="mdt-net-detail-tabs";
  ["headers","payload","preview","response","timing"].forEach(t=>{
    const b = el("button","mdt-ndt"+(t==="headers"?" on":"")); b.textContent=t.charAt(0).toUpperCase()+t.slice(1); b.dataset.t=t;
    b.addEventListener("click",()=>{ST.netDetTab=t;netDetTabs.querySelectorAll(".mdt-ndt").forEach(x=>x.classList.toggle("on",x.dataset.t===t));renderNetDetail();});
    netDetTabs.appendChild(b);
  });
  netDetail.appendChild(netDetTabs);
  const netDetBody = el("div"); netDetBody.id="mdt-net-detail-body"; netDetail.appendChild(netDetBody);
  pNetwork.appendChild(netDetail);

  /* ── Performance panel ── */
  const pPerf = el("div","mdt-panel"); pPerf.id="p-perf"; panelsEl.appendChild(pPerf);
  const perfScroll = el("div"); perfScroll.id="mdt-perf-scroll"; pPerf.appendChild(perfScroll);

  /* ── Application panel ── */
  const pStorage = el("div","mdt-panel"); pStorage.id="p-storage"; panelsEl.appendChild(pStorage);
  const storScroll = el("div"); storScroll.id="mdt-stor-scroll"; storScroll.style.display="none"; pStorage.appendChild(storScroll); // legacy hidden
  const appOuter = el("div"); appOuter.id="mdt-app-outer"; pStorage.appendChild(appOuter);
  // Mobile nav toggle
  const appMobToggle = el("button"); appMobToggle.id="mdt-app-mob-toggle"; appOuter.appendChild(appMobToggle);
  appMobToggle.setAttribute("aria-controls", "mdt-app-nav");
  appMobToggle.setAttribute("aria-expanded", "false");
  var mtIcon=el("span");mtIcon.textContent="☰";appMobToggle.appendChild(mtIcon);var mtLbl=el("span");mtLbl.textContent=" Storage";appMobToggle.appendChild(mtLbl);
  // Left nav
  const appNav = el("div"); appNav.id="mdt-app-nav"; appOuter.appendChild(appNav);
  function setStorageNavigator(open) {
    appNav.classList.toggle("mobile-open", open);
    appMobToggle.setAttribute("aria-expanded", String(open));
  }
  appMobToggle.addEventListener("click", () => setStorageNavigator(!appNav.classList.contains("mobile-open")));
  // Right detail
  const appDetail = el("div"); appDetail.id="mdt-app-detail"; appOuter.appendChild(appDetail);
  // Detail toolbar
  const appToolbar = el("div"); appToolbar.id="mdt-app-toolbar"; appDetail.appendChild(appToolbar);
  const appFilter = el("input"); appFilter.id="mdt-app-filter"; appFilter.placeholder="Filter"; appFilter.addEventListener("input",function(){appFilterTable(appFilter.value);}); appToolbar.appendChild(appFilter);
  const appRefreshBtn = el("button","mdt-app-tbtn"); appRefreshBtn.title="Refresh"; appRefreshBtn.textContent="↻"; appRefreshBtn.addEventListener("click",function(){loadAppSection(appCurrentSection);}); appToolbar.appendChild(appRefreshBtn);
  const appClearBtn = el("button","mdt-app-tbtn danger"); appClearBtn.title="Clear selected"; appClearBtn.textContent="🗑 Clear"; appClearBtn.addEventListener("click",function(){appClearCurrent();}); appToolbar.appendChild(appClearBtn);
  // Table wrap
  const appTableWrap = el("div"); appTableWrap.id="mdt-app-table-wrap"; appDetail.appendChild(appTableWrap);
  // Preview pane
  const appPreview = el("div"); appPreview.id="mdt-app-preview"; appPreview.classList.add("hidden"); appDetail.appendChild(appPreview);
  // App state
  var appCurrentSection = null;
  var appCurrentRows = [];
  var appSelRow = null;

  /* ── UA panel ── */
  const pUA = el("div","mdt-panel"); pUA.id="p-ua"; panelsEl.appendChild(pUA);
  const uaScroll = el("div"); uaScroll.id="mdt-ua-scroll"; pUA.appendChild(uaScroll);

  /* ── Guide panel ── */
  const pGuide = el("div","mdt-panel"); pGuide.id="p-guide"; panelsEl.appendChild(pGuide);
  const guideScroll = el("div"); guideScroll.id="mdt-guide-scroll"; pGuide.appendChild(guideScroll);

  /* inspect overlay */
  const iov = el("div"); iov.id="mdt-iov"; SHADOW.appendChild(iov);
  const ihl = el("div"); ihl.id="mdt-ihl"; SHADOW.appendChild(ihl);
  /* 4.2: outline that stays on the selected element (like Firefox's inspector) */
  const isel = el("div"); isel.id="mdt-isel"; SHADOW.appendChild(isel);
  const iselLbl = el("div"); iselLbl.id="mdt-isel-lbl"; SHADOW.appendChild(iselLbl);
  const mdtCloseToast = el("div"); mdtCloseToast.id="mdt-closetoast"; SHADOW.appendChild(mdtCloseToast);
  const itip = el("div"); itip.id="mdt-itip"; SHADOW.appendChild(itip);
  /* Custom animated pick cursor */
  const pickCursor = el("div"); pickCursor.id="mdt-pick-cursor"; SHADOW.appendChild(pickCursor);
  const pcRing = el("div","mdt-pick-ring"); pickCursor.appendChild(pcRing);
  const pcDot = el("div","mdt-pick-dot"); pickCursor.appendChild(pcDot);
  const pcH = el("div","mdt-pick-cross-h"); pickCursor.appendChild(pcH);
  const pcV = el("div","mdt-pick-cross-v"); pickCursor.appendChild(pcV);

  SHADOW.appendChild(root);
  attachHost();

  /* Resize only the panel. The document spacer is updated once on release. */
  let resizeGesture = null;
  let resizeFrame = 0;
  let resizeSettleFrame = 0;
  let heightTransitionTimer;
  let lastHandleTap = null;
  const maxH = () => Math.floor((window.visualViewport?.height || window.innerHeight) * 0.94);
  const minH = (maximum = maxH()) => Math.min(IS_MOBILE ? 200 : 180, Math.floor(maximum * 0.84));
  const clampHeight = (height, maximum = maxH()) => Math.round(Math.max(minH(maximum), Math.min(maximum, height)));

  function setPanelHeight(height, animate = false) {
    const maximum = maxH();
    const size = clampHeight(height, maximum);
    clearTimeout(heightTransitionTimer);
    root.classList.toggle("mdt-height-transition", animate);
    root.style.height = size + "px";
    handle.setAttribute("aria-valuenow", String(size));
    handle.setAttribute("aria-valuemin", String(minH(maximum)));
    handle.setAttribute("aria-valuemax", String(maximum));
    if (visible) applyBodyPadding(size);
    if (workspace.enabled) workspace.setHeight(size);
    else SET.panelHeight = size;
    saveSettings();
    if (animate) {
      heightTransitionTimer = setTimeout(() => root.classList.remove("mdt-height-transition"), 180);
    }
  }

  function beginResize(kind, id, x, y) {
    if (resizeGesture || !visible) return false;
    cancelAnimationFrame(resizeSettleFrame);
    const start = root.offsetHeight;
    const inlineHeight = root.style.height;
    if (root.classList.contains("mdt-height-transition")) {
      clearTimeout(heightTransitionTimer);
      root.classList.remove("mdt-height-transition");
      root.style.height = start + "px";
    }
    resizeGesture = {
      kind, id, x, y, start, inlineHeight, target: start, maximum: maxH(),
      began: performance.now(), moved: false, travelled: false,
    };
    root.classList.add("mdt-grabbing");
    return true;
  }

  function moveResize(x, y) {
    const gesture = resizeGesture;
    const delta = gesture.y - y;
    gesture.travelled ||= Math.hypot(x - gesture.x, delta) > 7;
    if (!gesture.moved && Math.abs(delta) < 4) return;
    gesture.moved = true;
    gesture.target = clampHeight(gesture.start + delta, gesture.maximum);
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      if (resizeGesture !== gesture) return;
      // Set the preview height and translation together so the grip never
      // flashes at the full-height position while the first move is processed.
      root.classList.add("mdt-resizing");
      root.style.height = gesture.maximum + "px";
      root.style.transform = "translateY(" + (gesture.maximum - gesture.target) + "px)";
    });
  }

  function endResize(cancelled = false) {
    const gesture = resizeGesture;
    if (!gesture) return;
    resizeGesture = null;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = 0;
    root.classList.remove("mdt-grabbing");

    if (gesture.moved) {
      lastHandleTap = null;
      root.style.removeProperty("transform");
      if (cancelled) root.style.height = gesture.inlineHeight;
      else setPanelHeight(gesture.target);
      resizeSettleFrame = requestAnimationFrame(() => {
        resizeSettleFrame = requestAnimationFrame(() => root.classList.remove("mdt-resizing"));
      });
    } else {
      root.classList.remove("mdt-resizing");
      root.style.height = gesture.inlineHeight;
      const time = performance.now();
      if (cancelled || gesture.travelled || time - gesture.began > 330) lastHandleTap = null;
      else if (lastHandleTap?.kind === gesture.kind && time - lastHandleTap.time < 330 &&
          Math.hypot(lastHandleTap.x - gesture.x, lastHandleTap.y - gesture.y) < 24) {
        lastHandleTap = null;
        const maximum = maxH();
        setPanelHeight(gesture.start < maximum * 0.8 ? maximum : maximum * 0.55, true);
      } else lastHandleTap = { kind: gesture.kind, x: gesture.x, y: gesture.y, time };
    }
    syncPanelViewport();
  }

  handle.tabIndex = 0;
  handle.setAttribute("role", "separator");
  handle.setAttribute("aria-label", "Resize Glow");
  handle.setAttribute("aria-orientation", "horizontal");

  // Safari's scrolling pipeline can start before a pointermove reaches this
  // shadow tree. Cancel native touch scrolling at the handle, from touchstart.
  // TouchEvents keep their original target even as the handle moves.
  const hasTouchEvents = typeof window.TouchEvent === "function";
  const activeTouch = event => resizeGesture?.kind === "touch" &&
    Array.from(event.changedTouches).find(touch => touch.identifier === resizeGesture.id);
  handle.addEventListener("touchstart", event => {
    if (resizeGesture?.kind === "touch" && event.touches.length > 1) {
      endResize(true);
      return;
    }
    if (event.touches.length !== 1 || !event.cancelable) return;
    const point = event.touches[0];
    if (beginResize("touch", point.identifier, point.clientX, point.clientY)) event.preventDefault();
  }, { passive: false });
  handle.addEventListener("touchmove", event => {
    const point = activeTouch(event);
    if (!point) return;
    if (!event.cancelable || event.touches.length !== 1) {
      endResize(true);
      return;
    }
    event.preventDefault();
    moveResize(point.clientX, point.clientY);
  }, { passive: false });
  handle.addEventListener("touchend", event => {
    const point = activeTouch(event);
    if (!point) return;
    if (event.cancelable) event.preventDefault();
    moveResize(point.clientX, point.clientY);
    endResize();
  }, { passive: false });
  handle.addEventListener("touchcancel", event => {
    if (activeTouch(event)) endResize(true);
  }, { passive: true });

  const activePointer = event => resizeGesture?.kind === "pointer" && event.pointerId === resizeGesture.id;
  handle.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || (hasTouchEvents && event.pointerType === "touch")) return;
    if (!beginResize("pointer", event.pointerId, event.clientX, event.clientY)) return;
    try { handle.setPointerCapture(event.pointerId); }
    catch { endResize(true); return; }
    event.preventDefault();
  });
  handle.addEventListener("pointermove", event => {
    if (activePointer(event)) moveResize(event.clientX, event.clientY);
  });
  handle.addEventListener("pointerup", event => {
    if (!activePointer(event)) return;
    moveResize(event.clientX, event.clientY);
    endResize();
  });
  for (const eventName of ["pointercancel", "lostpointercapture"]) {
    handle.addEventListener(eventName, event => { if (activePointer(event)) endResize(true); });
  }
  for (const eventName of ["blur", "pagehide"]) {
    window.addEventListener(eventName, () => endResize(true));
  }
  handle.addEventListener("keydown", event => {
    if (resizeGesture) {
      if (event.key === "Escape") { event.preventDefault(); endResize(true); }
      return;
    }
    const size = { ArrowUp: root.offsetHeight + 24, ArrowDown: root.offsetHeight - 24, Home: minH(), End: maxH() }[event.key];
    if (size == null) return;
    event.preventDefault();
    setPanelHeight(size);
  });
  handle.title = "Drag to resize · double-tap to change height";

  /* ═══════════════════════════════════════════════════════════
     PANEL SHOW/HIDE
  ═══════════════════════════════════════════════════════════ */
  let visible = false;
  function showPanel() {
    const wasVisible = visible;
    visible = true;
      attachHost();
    hostWatcher.observe(document.documentElement, { childList: true });
    root.classList.add("open");
    root.inert = false;
    mdtCloseToast.classList.remove("on");
    syncPanelViewport();
    updateSel();
    applyBodyPadding();
    if (!wasVisible) {
      if (closed) resumeDebuggerCapture();
      setMask(SET.maskCredentials);
      syncWorkspacePanels();
      resumeLayoutOverlays();
    }
    void glowRuntime.send({ action: "panelStateChanged", visible: true });
  }
  function hidePanel() {
    const wasVisible = visible;
    visible = false;
      if (inspecting) cancelPick();
    endResize(true);
    closeTabMenu();
    activeDismiss?.();
    htmlEditorOverlay?.remove();
    const focused = SHADOW.activeElement;
    if (focused) focused.blur();
    focusedPlugin()?.active.blur();
    root.classList.remove("open");
    root.inert = true;
    workspace.hide();
    mapLookup?.abort();
    if (wasVisible) syncWorkspacePanels();
    if (_fraf != null) { cancelAnimationFrame(_fraf); _fraf = null; }
    suspendLayoutOverlays();
    updateSel();
    removeBodyPadding();
    void glowRuntime.send({ action: "panelStateChanged", visible: false });
  }
  // The spacer lets the user scroll the page's last content above Glow.
  // Keep any part of it that is supporting the current page scroll position.
  let spacer = null;
  let spacerHeight = 0;
  let desiredSpacerHeight = 0;
  let spacerFrame = 0;
  let waitingToShrinkSpacer = false;
  function fitPageSpacer() {
    if (!spacer?.isConnected) return;
    let height = desiredSpacerHeight;
    const scroller = document.scrollingElement;
    if (scroller && spacerHeight > height) {
      const available = Math.max(0, scroller.scrollHeight - scroller.clientHeight - Math.max(0, scroller.scrollTop));
      height = Math.max(height, Math.ceil(spacerHeight - available));
    }
    if (height !== spacerHeight) {
      spacerHeight = height;
      spacer.style.setProperty("height", height + "px", "important");
    }
    const deferred = height > desiredSpacerHeight;
    if (deferred !== waitingToShrinkSpacer) {
      waitingToShrinkSpacer = deferred;
      if (deferred) window.addEventListener("scroll", scheduleSpacerShrink, { passive: true });
      else window.removeEventListener("scroll", scheduleSpacerShrink);
    }
  }
  function scheduleSpacerShrink() {
    if (spacerFrame || resizeGesture) return;
    spacerFrame = requestAnimationFrame(() => {
      spacerFrame = 0;
      if (!resizeGesture) fitPageSpacer();
    });
  }
  function removeBodyPadding() {
    window.removeEventListener("scroll", scheduleSpacerShrink);
    cancelAnimationFrame(spacerFrame);
    spacerFrame = 0;
    waitingToShrinkSpacer = false;
    spacer?.remove();
    spacerHeight = 0;
  }
  function applyBodyPadding(height = root.offsetHeight) {
    if (workspace.enabled && root.dataset.glowDock !== "bottom" && !SET.panelMaximized) height = 0;
    if (!spacer) {
      spacer = document.createElement("glow-page-spacer");
      spacer.setAttribute("aria-hidden", "true");
      for (const [property, value] of Object.entries({
        all: "initial", display: "block", width: "0", "pointer-events": "none", visibility: "hidden",
        "overflow-anchor": "none",
      })) spacer.style.setProperty(property, value, "important");
    }
    if (!spacer.isConnected) document.documentElement.append(spacer);
    desiredSpacerHeight = height;
    fitPageSpacer();
  }

function togglePanel() { visible ? hidePanel() : showPanel(); }
/* Closing stops capture and clears automatic reopening on reload. */
function closeDevTools(silent) {
  hidePanel();
  hostWatcher.disconnect();
  clearTimeout(hostRepair);
  hostRepair = 0;
  suspendDebuggerCapture();
  updateSel();
  try { glowRuntime.send({ action: "closeDevTools" }); } catch (e) {}
  if (silent) return;
  mdtCloseToast.textContent = "Reopen Glow from Safari Extensions or with Option/Alt + Shift + G.";
  mdtCloseToast.classList.add("on");
  clearTimeout(closeDevTools._t);
  closeDevTools._t = setTimeout(function () { mdtCloseToast.classList.remove("on"); }, 4000);
}

  /* ═══════════════════════════════════════════════════════════
     TAB SWITCH
  ═══════════════════════════════════════════════════════════ */
  const PANEL_MAP = { elements:pElements, console:pConsole, sources:pSources, network:pNetwork, perf:pPerf, storage:pStorage, ua:pUA, guide:pGuide };

  /* ── Plugin tabs (React, Vue, third-party) — see plugin-api.js / PLUGINS.md ── */
  const pluginState = {};     // id → { def, panel, handle, api }
  function addPluginTab(def) {
    if (pluginState[def.id] || tabEls[def.id]) return;
    const b = el("button", "mdt-tab mdt-tab-plugin"); b.dataset.tab = def.id;
    b.dataset.label = def.title;
    b.appendChild(svg(def.icon)); b.appendChild(tx(" " + def.title));
    if (def.description) b.title = def.description;
    b.addEventListener("click", function () { switchTab(def.id); });
    tabStrip.insertBefore(b, tabEls.guide && tabEls.guide.parentNode === tabStrip ? tabEls.guide : null);
    tabEls[def.id] = b;
    if (def.detect) { b.style.display = "none"; b.dataset.detecting = "1"; }
    const p = el("div", "mdt-panel mdt-plugin-panel"); p.id = "p-plugin-" + def.id;
    panelsEl.appendChild(p);
    PANEL_MAP[def.id] = p;
    pluginState[def.id] = { def: def, panel: p, handle: null, api: null };
    applyTabLayout();
  }
  function pluginHook(id, name, arg) {
    const st = pluginState[id];
    if (!st || !st.handle || typeof st.handle[name] !== "function") return;
    try { st.handle[name](arg); } catch (e) { logMsg("error", "[plugin " + id + "] " + name + "() failed: " + e.message, e.stack || ""); }
  }
  function showPlugin(id) {
    const st = pluginState[id];
    if (!st.mounted) {
      st.mounted = true;
      st.api = st.api || makePluginApi(st.def);
      try { st.handle = st.def.mount(st.panel, st.api) || {}; }
      catch (e) {
        st.handle = {};
        const err = el("div", "mdt-plugin-error");
        err.textContent = "The \u201c" + st.def.title + "\u201d plugin failed to start: " + e.message;
        st.panel.appendChild(err);
        logMsg("error", "[plugin " + id + "] mount() failed: " + e.message, e.stack || "");
      }
    }
    pluginHook(id, "onShow");
  }
  /* Framework tabs appear only when the page uses that framework */
  function runDetectors() {
    let changed = false;
    Object.keys(pluginState).forEach(function (id) {
      const st = pluginState[id], b = tabEls[id];
      if (!st.def.detect || !b || b.dataset.detecting !== "1") return;
      let ok = false;
      try { ok = !!st.def.detect(st.api || (st.api = makePluginApi(st.def))); } catch (e) { ok = false; }
      if (ok) { b.style.display = ""; delete b.dataset.detecting; changed = true; applyTabLayout(); }
    });
    return changed;
  }
  setInterval(function () { if (visible && !document.hidden) runDetectors(); }, 3000);
  function pluginsEmit(name, arg) {
    Object.keys(pluginState).forEach(function (id) {
      const st = pluginState[id];
      if (st.api) st.api._emit(name, arg);
      if (name === "navigate") pluginHook(id, "onNavigate", arg);
      if (name === "elementSelected") pluginHook(id, "onElementSelected", arg);
    });
  }
  if (modules.MDT_PLUGINS) {
    modules.MDT_PLUGINS.list().forEach(addPluginTab);
    modules.MDT_PLUGINS.onRegister(function (def) { addPluginTab(def); });
  }

  const workspace = createWorkspace({
    root, grid: panelsEl, tools: tbActions, panels: PANEL_MAP,
    available: visibleTabIds, title: id => tabEls[id]?.dataset.label || id,
    onLayout(id) {
      if (id && id !== ST.activeTab) switchTab(id);
      else syncWorkspacePanels();
      syncPanelViewport();
    },
    placeMenu: placeContextMenu, outside: onOutsideClick,
  });
  const shownPanels = new Set();
  let keyboardPanel = "";
  let portraitTab = "";
  const readyPanels = new Set();
  const paneObserver = new ResizeObserver(records => {
    for (const { target, contentRect } of records) {
      const wide = workspace.enabled && contentRect.width >= (target === pNetwork ? 650 : 480);
      target.classList.toggle("glow-wide-panel", wide);
      if (target === pElements) domGut.setAttribute("aria-orientation", stackStyles() ? "horizontal" : "vertical");
    }
  });
  for (const panel of [pElements, pNetwork, pStorage, pSources]) paneObserver.observe(panel);

  function restoreDockHeight() {
    const height = workspace.enabled ? workspace.height : SET.panelHeight;
    root.style.height = height > 0 ? height + "px" : "";
  }

  function panelShown(id) { return visible && workspace.has(id); }
  function syncWorkspacePanels() {
    workspace.render(ST.activeTab, keyboardPanel);
    for (const id of shownPanels) {
      if (panelShown(id)) continue;
      shownPanels.delete(id);
      if (pluginState[id]) pluginHook(id, "onHide");
      if (id === "perf" && _fraf != null) { cancelAnimationFrame(_fraf); _fraf = null; }
    }
    if (!visible) return;
    for (const id of Object.keys(PANEL_MAP)) {
      if (!panelShown(id) || shownPanels.has(id)) continue;
      shownPanels.add(id);
      if (id === "perf") renderPerf();
      if (id === "storage" && !readyPanels.has(id)) renderStorage();
      if (id === "ua") renderUA();
      if (id === "guide" && !readyPanels.has(id)) renderGuide();
      if (id === "elements" && !domTree.children.length) renderDom(document.documentElement);
      if (id === "sources") collectSources();
      if (id === "network") flushNet();
      if (id === "console") flushLogs();
      if (pluginState[id]) showPlugin(id);
      readyPanels.add(id);
    }
  }

  function switchTab(id, fromRotation = false) {
    if (!PANEL_MAP[id]) id = "console";
    if (Array.isArray(SET.hiddenTabs) && SET.hiddenTabs.indexOf(id) >= 0) {
      SET.hiddenTabs = SET.hiddenTabs.filter(function (x) { return x !== id; }); saveSettings(); applyTabLayout();
    }
    const prev = ST.activeTab;
    const showStorageAgain = id === "storage" && !panelShown(id) && readyPanels.has(id) && !fromRotation;
    ST.activeTab = id;
    if (!fromRotation) workspace.keepTab(id, prev);
    for (const [key, button] of Object.entries(tabEls)) {
      const selected = key === id;
      button.classList.toggle("on", selected);
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(selected));
      button.setAttribute("aria-controls", PANEL_MAP[key]?.id || "");
    }
    for (const [key, panel] of Object.entries(PANEL_MAP)) {
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-label", tabEls[key]?.dataset.label || key);

    }
    if (tabEls[id]) {
      const button = tabEls[id].getBoundingClientRect();
      const strip = tabStrip.getBoundingClientRect();
      if (button.left < strip.left) tabStrip.scrollLeft += button.left - strip.left;
      else if (button.right > strip.right) tabStrip.scrollLeft += button.right - strip.right;
    }
    syncWorkspacePanels();
    if (showStorageAgain) loadAppSection(appCurrentSection);
    if (!fromRotation && !workspace.enabled && id !== "guide" && SET.lastTab !== id) { SET.lastTab = id; saveSettings(); }
  }

  /* ═══════════════════════════════════════════════════════════
     4.3 — PANEL CUSTOMIZATION (Chrome DevTools "More tools" style)
     Show / hide / reorder the main panels; saved in mdtSettings.
     Desktop: drag tabs in the bar. Everywhere: ⋮ menu with grips + arrows.
  ═══════════════════════════════════════════════════════════ */
  function stripTabs() { return Array.prototype.filter.call(tabStrip.children, function (b) { return b.classList.contains("mdt-tab"); }); }
  function isHiddenTab(id) { return Array.isArray(SET.hiddenTabs) && SET.hiddenTabs.indexOf(id) >= 0; }
  function visibleTabIds() { return stripTabs().filter(function (b) { return b.dataset.detecting !== "1" && !isHiddenTab(b.dataset.tab); }).map(function (b) { return b.dataset.tab; }); }
  function applyTabLayout() {
    if (!tabStrip) return;
    const order = Array.isArray(SET.tabOrder) ? SET.tabOrder : [];
    const tabs = stripTabs();
    tabs.forEach(function (b, i) { if (b.dataset.idx === undefined) b.dataset.idx = String(i); });
    tabs.sort(function (a, b) {
      const ai = order.indexOf(a.dataset.tab), bi = order.indexOf(b.dataset.tab);
      return (ai >= 0 ? ai : order.length + +a.dataset.idx) - (bi >= 0 ? bi : order.length + +b.dataset.idx);
    });
    tabs.forEach(function (b) { tabStrip.appendChild(b); b.classList.toggle("mdt-tab-hidden", isHiddenTab(b.dataset.tab)); });
    updateStripFade();
  }
  function commitTabOrder() {
    const now = stripTabs().map(function (b) { return b.dataset.tab; });
    const old = Array.isArray(SET.tabOrder) ? SET.tabOrder : [];
    old.forEach(function (id) { if (now.indexOf(id) < 0) now.push(id); });  // keep plugins of other sites
    SET.tabOrder = now; saveSettings();
  }
  function setTabHidden(id, hide) {
    let h = Array.isArray(SET.hiddenTabs) ? SET.hiddenTabs.slice() : [];
    if (hide) {
      if (visibleTabIds().filter(function (x) { return x !== id; }).length === 0) { toast("At least one panel must stay visible"); return false; }
      if (h.indexOf(id) < 0) h.push(id);
    } else h = h.filter(function (x) { return x !== id; });
    SET.hiddenTabs = h; saveSettings(); applyTabLayout();
    if (hide && ST.activeTab === id) switchTab(visibleTabIds()[0]);
    else if (workspace.enabled) syncWorkspacePanels();
    return true;
  }
  function resetTabLayout() { SET.tabOrder = []; SET.hiddenTabs = []; saveSettings(); applyTabLayout(); }
  /* soft fade on the strip edge when more tabs are hidden by scrolling */
  function updateStripFade() {
    const l = tabStrip.scrollLeft > 2, r = tabStrip.scrollLeft + tabStrip.clientWidth < tabStrip.scrollWidth - 2;
    tabStrip.classList.toggle("ovf-l", l); tabStrip.classList.toggle("ovf-r", r);
  }
  tabStrip.addEventListener("scroll", updateStripFade, { passive: true });
  window.addEventListener("resize", updateStripFade, { passive: true });
  /* mouse wheel scrolls the strip horizontally (desktop, narrow windows) */
  tabStrip.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && tabStrip.scrollWidth > tabStrip.clientWidth) { tabStrip.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });

  /* drag tabs in the bar (mouse/pen) — like Chrome */
  let _tabDrag = null, _suppressTabClick = false;
  tabStrip.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const b = e.target.closest && e.target.closest(".mdt-tab"); if (!b || b.parentNode !== tabStrip) return;
    _tabDrag = { b: b, x: e.clientX, on: false, id: e.pointerId };
  });
  tabStrip.addEventListener("pointermove", function (e) {
    const d = _tabDrag; if (!d || e.pointerId !== d.id) return;
    if (!d.on) { if (Math.abs(e.clientX - d.x) < 6) return; d.on = true; d.b.classList.add("mdt-dragging"); try { tabStrip.setPointerCapture(e.pointerId); } catch (x) {} }
    const others = stripTabs().filter(function (t) { return t !== d.b && !t.classList.contains("mdt-tab-hidden") && t.style.display !== "none"; });
    for (let i = 0; i < others.length; i++) {
      const r = others[i].getBoundingClientRect();
      if (e.clientX < r.left + r.width / 2) { if (d.b.nextSibling !== others[i]) tabStrip.insertBefore(d.b, others[i]); return; }
    }
    if (others.length) { const last = others[others.length - 1]; if (last.nextSibling !== d.b) tabStrip.insertBefore(d.b, last.nextSibling); }
  });
  function endTabDrag(e) {
    const d = _tabDrag; if (!d || (e && e.pointerId !== d.id)) return;
    _tabDrag = null;
    if (d.on) { d.b.classList.remove("mdt-dragging"); _suppressTabClick = true; setTimeout(function () { _suppressTabClick = false; }, 0); commitTabOrder(); }
  }
  tabStrip.addEventListener("pointerup", endTabDrag);
  tabStrip.addEventListener("pointercancel", endTabDrag);
  tabStrip.addEventListener("click", function (e) { if (_suppressTabClick) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* Ctrl+[ / Ctrl+] — previous / next panel (Chrome shortcut) */
  root.addEventListener("keydown", function (e) {
    if (!(e.ctrlKey || e.metaKey) || (e.key !== "[" && e.key !== "]")) return;
    const ids = visibleTabIds(); if (!ids.length) return;
    let i = ids.indexOf(ST.activeTab); i = (i + (e.key === "]" ? 1 : ids.length - 1)) % ids.length;
    e.preventDefault(); switchTab(ids[i]);
  });

  /* ⋮ menu: every panel (jump, show/hide, reorder) — a bottom sheet on phones */
  const tabMenuBack = el("div"); tabMenuBack.id = "mdt-tmback"; root.appendChild(tabMenuBack);
  const tabMenu = el("div"); tabMenu.id = "mdt-tabmenu"; tabMenu.setAttribute("role", "dialog"); tabMenu.setAttribute("aria-label", "Panels"); root.appendChild(tabMenu);
  tabMenuBack.addEventListener("click", function () { closeTabMenu(); });
  function tabMenuEsc(e) { if (e.key === "Escape" && tabMenu.classList.contains("on")) { e.stopPropagation(); e.preventDefault(); closeTabMenu(); try { menuBtn.focus(); } catch (x) {} } }
  root.addEventListener("keydown", tabMenuEsc, true);
  tabMenu.tabIndex = -1;
  let cancelTabDrag;
  function closeTabMenu() {
    cancelTabDrag?.();
    document.removeEventListener("keydown", tabMenuEsc, true);
    tabMenu.classList.remove("on");
    tabMenuBack.classList.remove("on");
    menuBtn.classList.remove("on");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  function toggleTabMenu() { if (tabMenu.classList.contains("on")) closeTabMenu(); else openTabMenu(); }
  function openTabMenu() {
    renderTabMenu();
    if (!IS_MOBILE) tabMenu.style.top = (topbar.offsetTop + topbar.offsetHeight + 4) + "px";
    tabMenu.classList.add("on"); tabMenuBack.classList.add("on"); menuBtn.classList.add("on");
    menuBtn.setAttribute("aria-expanded", "true");
    document.addEventListener("keydown", tabMenuEsc, true);  /* Esc works even if focus fell back to the page */
    const f = tabMenu.querySelector(".mdt-tabm-name"); if (f && !IS_MOBILE) f.focus();
  }
  function renderTabMenu() {
    const hadFocus = tabMenu.contains(SHADOW.activeElement);
    const savedScroll = tabMenu.scrollTop;
    cancelTabDrag?.();
    while (tabMenu.firstChild) tabMenu.removeChild(tabMenu.firstChild);
    const head = el("div", "mdt-tabm-head"); head.appendChild(tx("Panels"));
    const reset = el("button", "mdt-tabm-reset"); reset.textContent = "Restore defaults";
    reset.addEventListener("click", function () { resetTabLayout(); renderTabMenu(); });
    head.appendChild(reset); tabMenu.appendChild(head);

    const themeLabel = el("label", "mdt-tabm-theme");
    const themePicker = el("select");
    for (const [id, theme] of Object.entries(glowThemes)) {
      const option = el("option");
      option.value = id;
      option.textContent = theme.label;
      themePicker.append(option);
    }
    themePicker.value = glowTheme;
    themePicker.addEventListener("change", function () {
      setGlowTheme(themePicker.value);
      HOST.dataset.glowTheme = glowTheme;
      for (const layer of pageLayers.values()) applyPageLayerTheme(layer);
    });
    themeLabel.append(tx("Theme"), themePicker);
    tabMenu.appendChild(themeLabel);

    const list = el("div", "mdt-tabm-list"); tabMenu.appendChild(list);
    const tabs = stripTabs().filter(function (b) { return b.dataset.detecting !== "1" && b.style.display !== "none"; });
    tabs.forEach(function (b, i) {
      const id = b.dataset.tab, hidden = isHiddenTab(id);
      const row = el("div", "mdt-tabm-row" + (hidden ? " off" : "") + (ST.activeTab === id ? " cur" : "")); row.dataset.tab = id;
      const grip = el("span", "mdt-tabm-grip"); grip.textContent = "⠇⠇"; grip.title = "Drag to reorder"; row.appendChild(grip);
      const cb = el("input", "mdt-tabm-ck"); cb.type = "checkbox"; cb.checked = !hidden; cb.title = hidden ? "Show in the bar" : "Hide from the bar";
      cb.setAttribute("aria-label", (hidden ? "Show " : "Hide ") + b.dataset.label);
      cb.addEventListener("change", function () { if (!setTabHidden(id, !cb.checked)) cb.checked = true; renderTabMenu(); });
      row.appendChild(cb);
      const name = el("button", "mdt-tabm-name");
      const ic = b.querySelector("svg"); if (ic) name.appendChild(ic.cloneNode(true));
      name.appendChild(tx(" " + (b.dataset.label || id)));
      if (hidden) { const h = sp("mdt-tabm-hint"); h.textContent = "hidden"; name.appendChild(h); }
      name.addEventListener("click", function () { closeTabMenu(); switchTab(id); });
      row.appendChild(name);
      const up = el("button", "mdt-tabm-arr"); up.textContent = "▲"; up.title = "Move left"; up.disabled = i === 0;
      const dn = el("button", "mdt-tabm-arr"); dn.textContent = "▼"; dn.title = "Move right"; dn.disabled = i === tabs.length - 1;
      up.addEventListener("click", function () { moveTab(id, -1); });
      dn.addEventListener("click", function () { moveTab(id, 1); });
      row.appendChild(up); row.appendChild(dn);
      list.appendChild(row);
      grip.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0 || cancelTabDrag) return;
        event.preventDefault();
        try { list.setPointerCapture(event.pointerId); } catch { return; }
        const pointer = event.pointerId;
        const scope = new AbortController();
        const signal = scope.signal;
        const initial = [...list.children];
        let y = event.clientY;
        let moved = false;
        let frame = 0;
        function place() {
          if (!moved) return;
          const neighbors = [...list.children].filter(item => item !== row);
          const next = neighbors.find(item => {
            const rect = item.getBoundingClientRect();
            return y < rect.top + rect.height / 2;
          });
          if ((next || null) !== row.nextElementSibling) {
            // Capture belongs to a stable element because the grip moves with its row.
            list.insertBefore(row, next || null);
          }
        }
        function scroll() {
          const rect = tabMenu.getBoundingClientRect();
          const delta = y < rect.top + 40 ? -9 : y > rect.bottom - 40 ? 9 : 0;
          if (delta) tabMenu.scrollTop += delta;
          place();
          frame = requestAnimationFrame(scroll);
        }
        function end(commit) {
          if (!cancelTabDrag) return;
          cancelTabDrag = null;
          scope.abort();
          cancelAnimationFrame(frame);
          row.classList.remove("drag");
          if (!commit && moved) {
            initial.forEach(item => list.append(item));
          } else if (moved) {
            [...list.children].forEach(item => tabStrip.append(tabEls[item.dataset.tab]));
            commitTabOrder();
            applyTabLayout();
            renderTabMenu();
          }
        }
        cancelTabDrag = () => end(false);
        list.addEventListener("pointermove", next => {
          if (next.pointerId !== pointer) return;
          y = next.clientY;
          if (!moved && Math.abs(y - event.clientY) > 7) {
            moved = true;
            row.classList.add("drag");
            frame = requestAnimationFrame(scroll);
          }
        }, { signal });
        list.addEventListener("pointerup", next => { if (next.pointerId === pointer) end(true); }, { signal });
        for (const name of ["pointercancel", "lostpointercapture"]) {
          list.addEventListener(name, next => { if (next.pointerId === pointer) end(false); }, { signal });
        }
      });
    });
    const foot = el("div", "mdt-tabm-foot");
    foot.textContent = IS_MOBILE ? "Tap a panel to open it · drag ⠇⠇ to reorder" : "Tip: drag tabs in the bar to reorder · Ctrl+[ / Ctrl+] switch panels";
    tabMenu.appendChild(foot);
    tabMenu.scrollTop = savedScroll;
    if (hadFocus && !tabMenu.contains(SHADOW.activeElement)) { try { tabMenu.focus({ preventScroll: true }); } catch (x) {} }
  }
  function moveTab(id, dir) {
    const tabs = stripTabs(); const i = tabs.indexOf(tabEls[id]); const j = i + dir;
    if (i < 0 || j < 0 || j >= tabs.length) return;
    if (dir < 0) tabStrip.insertBefore(tabs[i], tabs[j]); else tabStrip.insertBefore(tabs[i], tabs[j].nextSibling);
    commitTabOrder(); applyTabLayout(); renderTabMenu();
    const r = tabMenu.querySelector('[data-tab="' + id + '"] .mdt-tabm-arr' + (dir < 0 ? "" : ":last-child")); if (r && !r.disabled) r.focus();
  }

  /* ═══════════════════════════════════════════════════════════
     LOGGER — rich console entries
     entry = { seq, type, args?|msg?, stk, src{url,line,label}, ts, count,
               depth, parents[], group?, table?, expand?, text }
     `args` are live page values rendered by MDT_INSPECTOR (expandable).
  ═══════════════════════════════════════════════════════════ */
  const INS = modules.MDT_INSPECTOR || null;
  const HOOKS = modules.__MDT_HOOKS__ || null;
  const W = window;
  function waive(v) { return v; }
  let _logSeq = 0, _renderIdx = 0, _needFull = true;
  const _dirty = new Set();
  const _groupStack = [];
  const collapsedGroups = new Set();
  let _syncQueue = [], _syncTimer = null;

  function entryText(e) {
    if (e.msg !== undefined) return e.msg;
    if (!e.args) return "";
    try { return e.args.map(function (a) { return INS ? INS.summary(a, 0) : String(a); }).join(" "); } catch (x) { return ""; }
  }
  function logMsg(type, msg, stk, extra) {
    return addLog(Object.assign({ type: type, msg: String(msg), stk: stk || "" }, extra || {}));
  }
  function addLog(e) {
    if (ST.paused && e.type !== "input" && e.type !== "result") return null;
    if (e.group === "end") { if (_groupStack.length) _groupStack.pop(); return null; }
    e.seq = ++_logSeq;
    e.ts = e.ts || Date.now();
    e.count = 1;
    e.parents = _groupStack.slice();
    e.depth = e.parents.length;
    /* The plain-text form (search, export, preserve-log) is computed lazily */
    if (!("text" in e)) Object.defineProperty(e, "text", { configurable: true, enumerable: true,
      get: function () { const t = entryText(e); Object.defineProperty(e, "text", { value: t, writable: true, enumerable: true }); return t; } });
    if (!e.src && e.srcStack) e.src = srcFromStack(e.srcStack);
    else if (!e.src && e.stackRec) {
      /* source location resolved on first use (rendering, dedupe, preserve-log) */
      const rec = e.stackRec; delete e.stackRec;
      Object.defineProperty(e, "src", { configurable: true, enumerable: true,
        get: function () { const v = srcFromStack(rec.stack); Object.defineProperty(e, "src", { value: v, writable: true, enumerable: true }); return v; } });
    }
    if (ST.groupSim && !e.group && e.type !== "input" && e.type !== "result" && e.type !== "nav" && ST.logs.length) {
      const last = ST.logs[ST.logs.length - 1];
      if (last.type === e.type && !last.group && last.depth === e.depth && sameMessage(last, e) &&
          ((last.src && last.src.label) || "") === ((e.src && e.src.label) || "")) {
        last.count++; last.ts = e.ts; _dirty.add(last); schedRender(); return last;
      }
    }
    ST.logs.push(e);
    if (e.group === "start" || e.group === "startCollapsed") {
      _groupStack.push(e.seq);
      if (e.group === "startCollapsed") collapsedGroups.add(e.seq);
    }
    if (e.type === "error") { ST.errCount++; updateBadges(); }
    else if (e.type === "warn") { ST.warnCount++; updateBadges(); }
    if (ST.logs.length > 7000) {
      for (const item of ST.logs.splice(0, 1000)) {
        collapsedGroups.delete(item.seq);
        _dirty.delete(item);
      }
      _needFull = true;
    }
    if (!e.restored && e.type !== "input") queueSync(e);
    schedRender();
    return e;
  }

  /* Consecutive duplicates: same text, or the same primitive arguments
     (objects are compared by identity — never by an expensive preview). */
  function sameMessage(a, b) {
    if (a.msg !== undefined || b.msg !== undefined) return a.msg === b.msg && a.msg !== undefined;
    const x = a.args || [], y = b.args || [];
    if (x.length !== y.length) return false;
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }
  /* Preserve log: ship a text copy of each line to the background so the
     next document of this tab can show it (like Chrome's "Preserve log"). */
  function queueSync(e) {
    if (!ST.preserveLog) return;
    _syncQueue.push(e);
    if (_syncQueue.length > 3000) _syncQueue.splice(0, _syncQueue.length - 3000);
    if (!_syncTimer) _syncTimer = setTimeout(flushSync, 800);
  }
  function flushSync() {
    if (_syncTimer) { clearTimeout(_syncTimer); _syncTimer = null; }
    if (!_syncQueue.length) return;
    const items = _syncQueue.map(function (e) {
      return { type: e.type, text: (e.text || "").slice(0, 4000), ts: e.ts, src: e.src ? e.src.label : "", srcUrl: e.src ? e.src.url : "", srcLine: e.src ? e.src.line : 0 };
    });
    _syncQueue = [];
    try { glowRuntime.send({ action: "logAppend", items: items }).catch(function () {}); } catch (x) {}
  }
  flushPreservedLogs = flushSync;

  function srcFromStack(stack) {
    const lines = String(stack || "").split("\n");
    for (let i = 0; i < lines.length; i++) {
      const m = /((?:https?|file|blob):\/\/[^\s()]+?):(\d+)(?::(\d+))?\)?\s*$/.exec(lines[i]);
      if (m && !/(?:moz-extension:|safari-web-extension:|\bGlow[.-]user\.js(?:[?#]|$))/.test(m[1])) {
        const name = (m[1].split(/[?#]/)[0].split("/").pop()) || m[1];
        return { url: m[1], line: +m[2], col: +(m[3] || 0), label: name + ":" + m[2] };
      }
    }
    return null;
  }
  function cleanStack(stack) {
    return String(stack || "").split("\n").filter(function (l) { return l.trim() && !/moz-extension:\/\//.test(l); }).join("\n");
  }

  let _rt = null;
  function schedRender() {
    if (_rt) return;
    _rt = requestAnimationFrame(function () { _rt = null; if (visible && panelShown("console")) flushLogs(); });
  }
  function passes(e) {
    const lvl = ST.logFilter || "all";
    if (e.type !== "input" && e.type !== "result" && e.type !== "nav") {
      if (lvl === "all") { if (e.type === "debug") return false; }
      else if (lvl === "info") { if (e.type !== "info" && e.type !== "log") return false; }
      else if (lvl !== "verbose" && e.type !== lvl) return false;
    }
    if (ST.logSearch && (e.text || "").toLowerCase().indexOf(ST.logSearch) < 0) return false;
    for (let i = 0; i < e.parents.length; i++) if (collapsedGroups.has(e.parents[i])) return false;
    return true;
  }
  /* One malformed entry must never take the whole console down */
  modules.__MDT_ERRORS__ = modules.__MDT_ERRORS__ || [];
  function internalError(where, err) {
    modules.__MDT_ERRORS__.push(where + ": " + (err && err.message) + "\n" + (err && err.stack || ""));
    if (modules.__MDT_ERRORS__.length > 50) modules.__MDT_ERRORS__.shift();
  }
  const logModel = new WeakMap();
  function safeEntry(entry) {
    let row;
    try { row = buildEntry(entry); }
    catch (error) {
      internalError("buildEntry", error);
      row = el("div", "mdt-logentry " + (entry.type || "log"));
      row.appendChild(sp("mdt-le-msg", entry.text || entry.msg || "(unrenderable message)"));
    }
    logModel.set(row, entry);
    return row;
  }
  /* The DOM holds at most RENDER_CAP rows (like any real DevTools console);
     older matching messages are one tap away. */
  const RENDER_CAP = IS_MOBILE ? 600 : 1000;
  let _extraShown = 0, _moreRow = null;
  function moreRow(hidden) {
    const r = el("button", "mdt-log-more");
    r.textContent = "\u25b2 " + hidden + " earlier message" + (hidden > 1 ? "s" : "") + " \u2014 tap to show 500 more";
    r.addEventListener("click", function () { _extraShown += 500; _needFull = true; const h = logWrap.scrollHeight; renderLogs(); logWrap.scrollTop = logWrap.scrollHeight - h; });
    return r;
  }
  function renderLogs() {
    _needFull = false; _dirty.clear();
    const frag = document.createDocumentFragment();
    const shown = [];
    ST.logs.forEach(function (e) { e._row = null; if (passes(e)) shown.push(e); });
    const cap = RENDER_CAP + _extraShown;
    const start = Math.max(0, shown.length - cap);
    _moreRow = start > 0 ? moreRow(start) : null;
    if (_moreRow) frag.appendChild(_moreRow);
    for (let i = start; i < shown.length; i++) frag.appendChild(shown[i]._row = safeEntry(shown[i]));
    logWrap.textContent = "";
    logWrap.appendChild(frag);
    _renderIdx = ST.logs.length;
    logWrap.scrollTop = logWrap.scrollHeight;
  }
  function trimRows() {
    let n = logWrap.childElementCount - (_moreRow ? 1 : 0);
    const cap = RENDER_CAP + _extraShown;
    if (n <= cap + 200) return;
    let removed = 0;
    while (n > cap) {
      const first = _moreRow ? _moreRow.nextElementSibling : logWrap.firstElementChild;
      if (!first) break;
      const model = logModel.get(first);
      if (model) model._row = null;
      first.remove(); n--; removed++;
    }
    const prevHidden = _moreRow ? parseInt(_moreRow.textContent.replace(/\D+/, ""), 10) || 0 : 0;
    const nr = moreRow(prevHidden + removed);
    if (_moreRow) _moreRow.replaceWith(nr); else logWrap.insertBefore(nr, logWrap.firstChild);
    _moreRow = nr;
  }
  function flushLogs() {
    if (_needFull) return renderLogs();
    const stick = logWrap.scrollTop + logWrap.clientHeight >= logWrap.scrollHeight - 40;
    _dirty.forEach(function (e) { if (e._row && e._row.isConnected) { const r = safeEntry(e); e._row.replaceWith(r); e._row = r; } });
    _dirty.clear();
    if (_renderIdx < ST.logs.length) {
      const entries = ST.logs.slice(_renderIdx).filter(passes);
      if (entries.length > RENDER_CAP + _extraShown) return renderLogs();
      const fragment = document.createDocumentFragment();
      for (const entry of entries) fragment.appendChild(entry._row = safeEntry(entry));
      _renderIdx = ST.logs.length;
      logWrap.appendChild(fragment);
      trimRows();
    }
    if (stick) logWrap.scrollTop = logWrap.scrollHeight;
  }

  function fmtTime(t) { const d = new Date(t); return p2(d.getHours()) + ":" + p2(d.getMinutes()) + ":" + p2(d.getSeconds()) + "." + p3(d.getMilliseconds()); }

  function buildEntry(e) {
    if (e.type === "nav") {
      const n = el("div", "mdt-lognav");
      n.textContent = "Navigated to " + e.text;
      return n;
    }
    const row = el("div", "mdt-logentry " + e.type + (e.group ? " grp" : "") + (e.restored ? " restored" : ""));
    if (e.depth) row.style.paddingLeft = (6 + e.depth * 14) + "px";
    if (e.type === "input") {
      const pfx = sp("mdt-le-ic mdt-in-pfx", "›");
      const msg = el("div", "mdt-le-msg mdt-in-code"); paintCode(msg, e.text);
      row.appendChild(pfx); row.appendChild(msg);
      row.addEventListener("click", function () { if (String(window.getSelection()).length) return; replEl.value = e.text; replEl.focus(); replEl.selectionStart = replEl.selectionEnd = replEl.value.length; autoHRepl(); });
      row.title = "Click to edit again";
      return row;
    }
    const ic = el("span", "mdt-le-ic");
    if (e.type === "error") { ic.textContent = "✖"; ic.style.color = "var(--red)"; }
    else if (e.type === "warn") { ic.textContent = "⚠"; ic.style.color = "var(--yel)"; }
    else if (e.type === "info") { ic.textContent = "ℹ"; ic.style.color = "var(--info)"; }
    else if (e.type === "result") { ic.textContent = "‹"; ic.style.color = "var(--dim)"; }
    else if (e.type === "debug") { ic.textContent = "•"; ic.style.color = "var(--dim)"; }
    row.appendChild(ic);

    const body = el("div", "mdt-le-body");
    const m = el("div", "mdt-le-msg");
    if (e.group) {
      const arr = sp("mdt-grp-arrow", collapsedGroups.has(e.seq) ? "▶" : "▼");
      m.appendChild(arr);
      row.classList.add("mdt-grp-head");
      row.addEventListener("click", function (ev) {
        if (ev.target.closest(".mdt-i-tree,.mdt-i-node,.mdt-le-src")) return;
        if (collapsedGroups.has(e.seq)) collapsedGroups.delete(e.seq); else collapsedGroups.add(e.seq);
        _needFull = true; renderLogs();
      });
    }
    if (e.args && INS) {
      try {
        if (e.table) m.appendChild(INS.table(e.args[0], e.args[1]));
        else if (e.expand) m.appendChild(INS.render(e.args[0], { expanded: true }));
        else INS.formatArgs(e.args).forEach(function (n, i) { if (i) m.appendChild(document.createTextNode(" ")); m.appendChild(n); });
      } catch (x) { m.appendChild(document.createTextNode(e.text)); }
    } else {
      m.appendChild(document.createTextNode(e.text));
    }
    body.appendChild(m);
    if (e.stk) {
      const stk = el("div", "mdt-le-stk");
      const lines = e.stk.split("\n");
      lines.slice(0, 12).forEach(function (l) {
        const ln = el("div", "mdt-stk-line");
        const loc = srcFromStack(l);
        ln.textContent = l;
        if (loc) { ln.classList.add("link"); ln.addEventListener("click", function (ev) { ev.stopPropagation(); openSourceAt(loc.url, loc.line); }); }
        stk.appendChild(ln);
      });
      if (lines.length > 12) stk.appendChild(sp("mdt-stk-more", "… " + (lines.length - 12) + " more frames"));
      body.appendChild(stk);
    }
    row.appendChild(body);

    if (e.count > 1) { const cnt = el("span", "mdt-cnt"); cnt.textContent = e.count; row.appendChild(cnt); }
    const meta = el("div", "mdt-le-meta");
    if (ST.timestamps) meta.appendChild(sp("mdt-le-ts", fmtTime(e.ts)));
    if (e.src) {
      const srcEl = el("span", "mdt-le-src"); srcEl.textContent = e.src.label; srcEl.title = e.src.url + ":" + e.src.line;
      srcEl.addEventListener("click", function (ev) { ev.stopPropagation(); openSourceAt(e.src.url, e.src.line); });
      meta.appendChild(srcEl);
      if (e.src.col && /^https?:/.test(e.src.url)) {
        const mapped = el("button", "mdt-style-action-btn");
        mapped.textContent = "↪";
        mapped.title = mapped.ariaLabel = "Open original source from map";
        mapped.addEventListener("click", event => {
          event.stopPropagation();
          void showOriginalSource(e.src.url, e.src.line, e.src.col);
        });
        meta.append(mapped);
      }
    } else if (e.restored && e.srcLabel) meta.appendChild(sp("mdt-le-src", e.srcLabel));
    if ((e.type === "error" || e.type === "warn") && modules.MDT_AI && aiExplainOn()) {
      const ask = el("button", "mdt-ai-ask");
      ask.title = e.type === "error" ? "Explain this error" : "Explain this warning";
      ask.setAttribute("aria-label", ask.title);
      ask.appendChild(modules.MDT_AI.icon());
      ask.setAttribute("aria-expanded", e._aiPanel ? "true" : "false");
      ask.addEventListener("click", function (ev) { ev.stopPropagation(); aiExplainEntry(e, row, body, ask); });
      ask.addEventListener("dblclick", function (ev) { ev.stopPropagation(); });
      row.classList.add("mdt-ai-row");
      m.appendChild(ask);
    }
    if (meta.childNodes.length && !meta.parentNode) row.appendChild(meta);
    /* an open explanation survives re-renders (repeated errors, filters) */
    if (e._aiPanel && aiExplainOn()) { body.appendChild(e._aiPanel); row.classList.add("mdt-ai-open"); }

    row.addEventListener("dblclick", async event => {
      if (String(SHADOW.getSelection?.() || window.getSelection()).trim()) return;
      if (event.target.closest("button,input,[role=button]")) return;
      const text = e.text + (e.stk ? "\n" + e.stk : "");
      if (await copyText(SET.maskCredentials ? maskText(text) : text)) flash(row);
    });
    return row;
  }
  function flash(n) { n.classList.add("mdt-flash"); setTimeout(function () { n.classList.remove("mdt-flash"); }, 600); }

  function clearConsole(fromPage) {
    if (!fromPage) HOOKS?.flush();
    ST.logs = []; ST.errCount = 0; ST.warnCount = 0;
    _groupStack.length = 0; collapsedGroups.clear(); _dirty.clear(); _needFull = true;
    updateBadges(); renderLogs();
    _syncQueue = [];
    try { glowRuntime.send({ action: "logClear" }).catch(function () {}); } catch (x) {}
    if (fromPage) logMsg("info", "console.clear() was called by the page");
  }

  function updateBadges() {
    if (badges.err) { badges.err.textContent = ST.errCount > 99 ? "99+" : ST.errCount; badges.err.style.display = ST.errCount ? "" : "none"; }
    if (badges.net) { badges.net.textContent = ST.netCount > 999 ? "999+" : ST.netCount; badges.net.style.display = ST.netCount ? "" : "none"; }
  }

  /* ═══════════════════════════════════════════════════════════
     PAGE HOOKS → console
  ═══════════════════════════════════════════════════════════ */
  function onHookRecord(r) {
    switch (r.kind) {
      case "console":
        addLog({ type: r.level === "debug" ? "debug" : r.level, args: r.args, group: r.group, table: r.table,
                 expand: r.expand, stk: r.showStack ? cleanStack(r.stack) : "", stackRec: r, ts: r.ts });
        break;
      case "clear": if (!ST.paused) clearConsole(true); break;
      case "error":
        addLog({ type: "error", msg: "Uncaught " + String(r.message || "Error").replace(/^Uncaught\s+/, ""),
                 stk: cleanStack(r.stack), src: r.file ? srcFromStack(r.file + ":" + r.line + ":" + r.col) : null, ts: r.ts });
        break;
      case "rejection":
        addLog({ type: "error", msg: "Uncaught (in promise) " + r.message, stk: cleanStack(r.stack), srcStack: r.stack, ts: r.ts });
        break;
      case "resource-error":
        if (ST.showNetErrors) addLog({ type: "error", msg: "Failed to load resource: <" + r.tag + "> " + r.url, ts: r.ts });
        break;
      case "csp":
        ST.cspViolations.push(r); if (ST.cspViolations.length > 200) ST.cspViolations.shift();
        renderCspList();
        if (ST.showNetErrors) addLog({ type: "warn", msg: "Content-Security-Policy blocked " + (r.blocked || "inline code") + " (" + r.directive + ")" + (r.sample ? " — " + r.sample : ""),
                 src: r.file ? srcFromStack(r.file + ":" + r.line + ":0") : null, ts: r.ts });
        break;
    }
  }

  /* ═══════════════════════════════════════════════════════════
     REPL + AUTOCOMPLETE
  ═══════════════════════════════════════════════════════════ */
  const JS_KEYWORDS = ["async","await","break","case","catch","class","const","continue","debugger","default","delete","do","else","export","extends","false","finally","for","function","if","import","in","instanceof","let","new","null","of","return","static","super","switch","this","throw","true","try","typeof","undefined","var","void","while","with","yield"];
  const CL_NAMES = ["$0","$_","$","$$","$x","copy","inspect","clear","keys","values","dir","table","monitorEvents","unmonitorEvents","getEventListeners"];

  /* 4.5: Chrome-style prompt. Live syntax colours, eager preview, completion at the caret
     with ghost text, auto-closed brackets, smart indent, history that keeps your draft,
     and a key row on phones. Nothing here ever runs page code while you type. */
  const JS_KW_SET = new Set(JS_KEYWORDS);
  const JS_NO_RX = new Set(["this", "super", "null", "true", "false", "undefined"]);
  const RX_LIT = /\/(?:[^\/\\\n\[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y;
  const RX_NUMBER = /(?:0[xXbBoO][\da-fA-F_]+n?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?)/y;
  const RX_WORD = /[A-Za-z_$\u0080-￿][\w$\u0080-￿]*/y;
  /* Whole-text tokenizer (comments, strings and templates may span lines).
     out.open = the caret at the end of src would be inside a string or comment. */
  function replTokens(src) {
    const out = []; out.open = false;
    const n = src.length, tm = []; let i = 0, depth = 0, prev = null;
    const add = function (c, t) { out.push([c, t]); if (c !== "cmt" && t.trim()) prev = [c, t]; };
    const tmpl = function (start) {
      while (i < n) {
        if (src[i] === "\\") { i += 2; continue; }
        if (src[i] === "`") { i++; add("str", src.slice(start, i)); return; }
        if (src[i] === "$" && src[i + 1] === "{") { add("str", src.slice(start, i)); add("op", "${"); i += 2; tm.push(depth); return; }
        i++;
      }
      i = n; out.open = true; add("str", src.slice(start));
    };
    while (i < n) {
      const c = src[i], c2 = src[i + 1];
      if (/\s/.test(c)) { const s = i; while (i < n && /\s/.test(src[i])) i++; out.push(["", src.slice(s, i)]); continue; }
      if (c === "/" && c2 === "/") { let e = src.indexOf("\n", i); if (e < 0) { e = n; out.open = true; } add("cmt", src.slice(i, e)); i = e; continue; }
      if (c === "/" && c2 === "*") { let e = src.indexOf("*/", i + 2); if (e < 0) { e = n; out.open = true; } else e += 2; add("cmt", src.slice(i, e)); i = e; continue; }
      if (c === "'" || c === "\"") {
        let j = i + 1, closed = false;
        while (j < n && src[j] !== "\n") { if (src[j] === "\\") { j += 2; continue; } if (src[j] === c) { closed = true; j++; break; } j++; }
        j = Math.min(j, n); if (!closed && j >= n) out.open = true;
        add("str", src.slice(i, j)); i = j; continue;
      }
      if (c === "`") { const s = i; i++; tmpl(s); continue; }
      if (c === "}" && tm.length && tm[tm.length - 1] === depth) { tm.pop(); add("op", "}"); i++; tmpl(i); continue; }
      if (c === "/") {
        const rxOk = !prev || (prev[0] === "op" && !/[)\]}]$/.test(prev[1])) || (prev[0] === "kw" && !JS_NO_RX.has(prev[1]));
        if (rxOk) { RX_LIT.lastIndex = i; const m = RX_LIT.exec(src); if (m) { add("rx", m[0]); i += m[0].length; continue; } }
      }
      if (/\d/.test(c) || (c === "." && /\d/.test(c2 || ""))) { RX_NUMBER.lastIndex = i; const m = RX_NUMBER.exec(src); if (m) { add("num", m[0]); i += m[0].length; continue; } }
      RX_WORD.lastIndex = i; const w = RX_WORD.exec(src);
      if (w) {
        const afterDot = prev && prev[0] === "op" && /\.$/.test(prev[1]);
        const t = w[0], next = src.slice(i + t.length).match(/^\s*(.)/);
        let k = "";
        if (afterDot) k = next && next[1] === "(" ? "fn" : "prop";
        else if (JS_KW_SET.has(t)) k = "kw";
        else if (next && next[1] === "(") k = "fn";
        else if (/^[A-Z]/.test(t)) k = "cls";
        add(k, t); i += t.length; continue;
      }
      if (c === "{") depth++; else if (c === "}") depth = Math.max(0, depth - 1);
      if (c === "?" && c2 === ".") { add("op", "?."); i += 2; continue; }
      add("op", c); i++;
    }
    return out;
  }
  function paintCode(box, src) {
    if (src.length > 20000) { box.appendChild(tx(src)); return; }
    replTokens(src).forEach(function (t) { box.appendChild(t[0] ? sp("tok-" + t[0], t[1]) : tx(t[1])); });
  }

  /* Eager preview: a tiny expression interpreter of our own, so nothing is ever evaluated
     by the JS engine. Page functions and page-defined getters are never called and page
     objects are never coerced: anything else stops the preview. */
  const BAIL = { bail: true }, SHORT = { short: true };
  function bail() { throw BAIL; }
  const isPrim = function (v) { return v === null || (typeof v !== "object" && typeof v !== "function"); };
  const isNativeFn = function (f) {
    try { return /^\s*function\s+[\w$ ]+\(\)\s*\{\s*\[native code\]\s*\}\s*$/.test(Function.prototype.toString.call(f)); } catch (x) { return false; }
  };
  function getProp(o, k) {
    let c = o, g = 0, d = null;
    try { while (c && g++ < 24 && !(d = Object.getOwnPropertyDescriptor(c, k))) c = Object.getPrototypeOf(c); } catch (x) { bail(); }
    if (!d) return undefined;
    if ("value" in d) return waive(d.value);
    if (!d.get) return undefined;
    if (!isNativeFn(d.get)) bail();
    try { return waive(Function.prototype.call.call(d.get, o)); } catch (x) { bail(); }
  }
  function member(o, k) {
    if (o === null || o === undefined) bail();
    if (typeof k !== "string" && typeof k !== "number") bail();
    if (typeof o === "string") { if (k === "length") return o.length; if (typeof k === "number" || /^\d+$/.test(k)) return o[k]; return undefined; }
    if (typeof o !== "object" && typeof o !== "function") return undefined;
    return getProp(o, String(k));
  }
  const PURE = {
    str: new Set(["at", "charAt", "charCodeAt", "codePointAt", "concat", "endsWith", "includes", "indexOf", "lastIndexOf", "localeCompare", "normalize", "replace", "replaceAll", "slice", "split", "startsWith", "substring", "toLowerCase", "toString", "toUpperCase", "trim", "trimEnd", "trimStart", "valueOf"]),
    num: new Set(["toExponential", "toFixed", "toPrecision", "toString", "valueOf"]),
    math: new Set(["abs", "acos", "asin", "atan", "atan2", "cbrt", "ceil", "cos", "exp", "floor", "hypot", "log", "log10", "log2", "max", "min", "pow", "round", "sign", "sin", "sqrt", "tan", "trunc"]),
    number: new Set(["isFinite", "isInteger", "isNaN", "isSafeInteger", "parseFloat", "parseInt"]),
    arr: new Set(["at", "concat", "includes", "indexOf", "join", "lastIndexOf", "slice"]),
    dom: new Set(["closest", "contains", "getAttribute", "getElementById", "getElementsByClassName", "getElementsByTagName", "hasAttribute", "matches", "querySelector", "querySelectorAll"]),
    fn: { parseInt: parseInt, parseFloat: parseFloat, isNaN: isNaN, isFinite: isFinite, String: String, Number: Number, Boolean: Boolean,
      encodeURIComponent: encodeURIComponent, decodeURIComponent: decodeURIComponent, encodeURI: encodeURI, decodeURI: decodeURI, atob: atob, btoa: btoa },
  };
  function pureCall(o, k, a) {
    const t = typeof o, prims = a.every(isPrim);
    if (t === "string") { if (!PURE.str.has(k) || !prims) bail(); return String.prototype[k].apply(o, a); }
    if (t === "number") { if (!PURE.num.has(k) || !prims) bail(); return Number.prototype[k].apply(o, a); }
    if (o === null || (t !== "object" && t !== "function")) bail();
    if (o === Math) { if (!PURE.math.has(k) || !prims) bail(); return Math[k].apply(Math, a); }
    if (o === Number) { if (!PURE.number.has(k) || !prims) bail(); return Number[k].apply(Number, a); }
    if (o === Array) { if (k !== "isArray") bail(); return Array.isArray(a[0]); }
    if (o === Object) { if ((k !== "keys" && k !== "getOwnPropertyNames") || !a[0] || isPrim(a[0])) bail(); try { return Object[k](a[0]); } catch (x) { bail(); } }
    if (o === JSON) { if (!prims) bail(); if (k === "parse" || k === "stringify") return JSON[k](a[0]); bail(); }
    if (Array.isArray(o)) {
      if (!PURE.arr.has(k) || !prims || o.length > 100000) bail();
      if ((k === "join" || k === "concat") && !Array.prototype.every.call(o, isPrim)) bail();
      return Array.prototype[k].apply(o, a);
    }
    if (PURE.dom.has(k) && a.length && a.every(function (x) { return typeof x === "string"; }) && typeof getProp(o, "nodeType") === "number") {
      const f = getProp(o, k);
      if (typeof f !== "function" || !isNativeFn(f)) bail();
      try { return waive(Function.prototype.apply.call(f, o, a)); } catch (x) { bail(); }
    }
    bail();
  }
  function globalValue(name) {
    if (name === "undefined") return undefined;
    if (name === "NaN") return NaN;
    if (name === "Infinity") return Infinity;
    if (name === "$0") { if (ST.domSel) return waive(ST.domSel); return undefined; }
    if (name === "$_") return ST.lastResult;
    if (name === "Math") return Math;
    if (name === "JSON") return JSON;
    if (name === "Number") return Number;
    if (name === "Object") return Object;
    if (name === "Array") return Array;
    if (!W) bail();
    let c = W, g = 0, d = null;
    try { while (c && g++ < 24 && !(d = Object.getOwnPropertyDescriptor(c, name))) c = Object.getPrototypeOf(c); } catch (x) { bail(); }
    if (!d) bail();
    return getProp(W, name);
  }
  function pageHas(name) { try { return !!W && name in W; } catch (x) { return true; } }
  function globalCall(name, a) {
    if (name === "$" || name === "$$") {
      if (pageHas(name) || typeof a[0] !== "string") bail();
      try { return name === "$" ? document.querySelector(a[0]) : Array.from(document.querySelectorAll(a[0])); } catch (x) { bail(); }
    }
    if (!Object.prototype.hasOwnProperty.call(PURE.fn, name)) bail();
    const own = W ? getProp(W, name) : undefined;
    if (own !== undefined && !isNativeFn(own)) bail();
    if (name !== "Boolean" && !a.every(isPrim)) bail();
    return PURE.fn[name].apply(null, a);
  }
  /* Expression parser → closures. No assignment, no ++/--, no new, no arrows, no functions. */
  function parseExpr(src) {
    let i = 0, nodes = 0, level = 0;
    const n = src.length;
    const ws = function () { while (i < n && /\s/.test(src[i])) i++; };
    const step = function () { if (++nodes > 400) bail(); };
    const eat = function (s) { ws(); if (src.startsWith(s, i)) { i += s.length; return true; } return false; };
    const LV = [["??"], ["||"], ["&&"], ["|"], ["^"], ["&"], ["===", "!==", "==", "!="], ["<=", ">=", "<", ">"], [">>>", "<<", ">>"], ["+", "-"], ["*", "/", "%"]];
    const opAt = function (list) {
      ws();
      for (let q = 0; q < list.length; q++) {
        const op = list[q];
        if (!src.startsWith(op, i)) continue;
        const nx = src[i + op.length];
        if (nx === "=" && !/^[=!<>]/.test(op)) bail();
        if ((op === "|" && nx === "|") || (op === "&" && nx === "&") || (op === "+" && nx === "+") || (op === "-" && nx === "-") || (op === "*" && nx === "*") || (op === "<" && nx === "<") || (op === ">" && nx === ">")) continue;
        if (op === "/" && (nx === "/" || nx === "*")) bail();
        return op;
      }
      return null;
    };
    const prim2 = function (x, y) { if (!isPrim(x) || !isPrim(y)) bail(); };
    const BIN = {
      "===": function (x, y) { return x === y; }, "!==": function (x, y) { return x !== y; },
      "==": function (x, y) { if (typeof x === "object" && x || typeof y === "object" && y) { if (isPrim(x) || isPrim(y)) bail(); } return x == y; },
      "!=": function (x, y) { if (typeof x === "object" && x || typeof y === "object" && y) { if (isPrim(x) || isPrim(y)) bail(); } return x != y; },
      "<": function (x, y) { prim2(x, y); return x < y; }, ">": function (x, y) { prim2(x, y); return x > y; },
      "<=": function (x, y) { prim2(x, y); return x <= y; }, ">=": function (x, y) { prim2(x, y); return x >= y; },
      "+": function (x, y) { prim2(x, y); return x + y; }, "-": function (x, y) { prim2(x, y); return x - y; },
      "*": function (x, y) { prim2(x, y); return x * y; }, "/": function (x, y) { prim2(x, y); return x / y; },
      "%": function (x, y) { prim2(x, y); return x % y; },
      "|": function (x, y) { prim2(x, y); return x | y; }, "^": function (x, y) { prim2(x, y); return x ^ y; },
      "&": function (x, y) { prim2(x, y); return x & y; }, "<<": function (x, y) { prim2(x, y); return x << y; },
      ">>": function (x, y) { prim2(x, y); return x >> y; }, ">>>": function (x, y) { prim2(x, y); return x >>> y; },
    };
    function ternary() {
      if (++level > 40) bail();
      const c = binary(0);
      ws();
      if (src[i] === "?" && src[i + 1] !== "." && src[i + 1] !== "?") {
        i++; const a = ternary(); if (!eat(":")) bail(); const b = ternary();
        level--; return function () { return c() ? a() : b(); };
      }
      level--; return c;
    }
    function binary(l) {
      if (l >= LV.length) return power();
      let left = binary(l + 1), op;
      while ((op = opAt(LV[l]))) {
        step(); i += op.length;
        const a = left, b = binary(l + 1);
        if (op === "??") left = function () { const v = a(); return v === null || v === undefined ? b() : v; };
        else if (op === "||") left = function () { return a() || b(); };
        else if (op === "&&") left = function () { return a() && b(); };
        else { const f = BIN[op]; left = function () { return f(a(), b()); }; }
      }
      return left;
    }
    function power() {
      const a = unary(); ws();
      if (src.startsWith("**", i)) {
        if (src[i + 2] === "=") bail();
        i += 2; const b = power();
        return function () { const x = a(), y = b(); prim2(x, y); return x ** y; };
      }
      return a;
    }
    function unary() {
      ws(); step();
      if (src.startsWith("++", i) || src.startsWith("--", i)) bail();
      const c = src[i];
      if (c === "!") { i++; const a = unary(); return function () { return !a(); }; }
      if (c === "-" || c === "+" || c === "~") {
        i++; const a = unary();
        return function () { const v = a(); if (!isPrim(v)) bail(); return c === "-" ? -v : c === "+" ? +v : ~v; };
      }
      const kw = /^(typeof|void|delete|new|await|yield|function|class|async)\b/.exec(src.slice(i, i + 9));
      if (kw) {
        if (kw[1] === "typeof") { i += 6; const a = unary(); return function () { try { return typeof a(); } catch (x) { if (x === BAIL) return "undefined"; throw x; } }; }
        if (kw[1] === "void") { i += 4; const a = unary(); return function () { a(); return undefined; }; }
        bail();
      }
      return chain();
    }
    function args() {
      const out = [];
      ws();
      if (eat(")")) return out;
      for (;;) { if (src.startsWith("...", i)) bail(); out.push(ternary()); if (eat(")")) return out; if (!eat(",")) bail(); ws(); }
    }
    function chain() {
      let base = primary(), ident = base.ident || null, recv = null, key = null;
      for (;;) {
        ws(); step();
        const opt = src.startsWith("?.", i) && !/\d/.test(src[i + 2] || "");
        if (opt) i += 2;
        const isDot = opt ? /[A-Za-z_$]/.test(src[i] || "") : src[i] === "." && src[i + 1] !== ".";
        if (isDot) {
          if (!opt) i++;
          ws(); RX_WORD.lastIndex = i; const m = RX_WORD.exec(src); if (!m) bail();
          i += m[0].length;
          const o = base, k = m[0];
          recv = o; key = function () { return k; }; ident = null;
          base = wrapMember(o, key, opt);
          continue;
        }
        if (src[i] === "[") {
          i++; const kx = ternary(); if (!eat("]")) bail();
          const o = base;
          recv = o; key = kx; ident = null;
          base = wrapMember(o, kx, opt);
          continue;
        }
        if (src[i] === "(") {
          i++; const ax = args(), r = recv, kf = key, id = ident;
          if (id) base = function () { return globalCall(id, ax.map(function (f) { return f(); })); };
          else if (r) base = function () {
            const o = r();
            if (o === null || o === undefined) { if (opt) throw SHORT; bail(); }
            const k = kf(); if (typeof k !== "string") bail();
            return pureCall(o, k, ax.map(function (f) { return f(); }));
          };
          else bail();
          recv = null; key = null; ident = null;
          continue;
        }
        if (src[i] === "`") bail();
        if (opt) bail();
        break;
      }
      const end = base;
      return function () { try { return end(); } catch (x) { if (x === SHORT) return undefined; throw x; } };
    }
    function wrapMember(o, kf, opt) {
      return function () {
        const v = o();
        if ((v === null || v === undefined) && opt) throw SHORT;
        return member(v, kf());
      };
    }
    function primary() {
      ws(); step();
      const c = src[i];
      if (c === undefined) bail();
      if (c === "(") { i++; const a = ternary(); if (!eat(")")) bail(); return a; }
      if (c === "[") {
        i++; const items = [];
        for (;;) { if (eat("]")) break; if (src.startsWith("...", i)) bail(); items.push(ternary()); if (eat("]")) break; if (!eat(",")) bail(); }
        return function () { return items.map(function (f) { return f(); }); };
      }
      if (c === "{") {
        i++; const props = [];
        for (;;) {
          if (eat("}")) break;
          ws(); let k;
          if (src[i] === "'" || src[i] === "\"") { const s = strLit(); k = s; }
          else { RX_WORD.lastIndex = i; const m = RX_WORD.exec(src); if (!m) bail(); k = m[0]; i += k.length; }
          if (eat(":")) props.push([k, ternary()]);
          else { const nm = k; props.push([k, function () { return globalValue(nm); }]); }
          if (eat("}")) break;
          if (!eat(",")) bail();
        }
        return function () { const o = {}; props.forEach(function (p) { o[p[0]] = p[1](); }); return o; };
      }
      if (c === "'" || c === "\"") { const s = strLit(); return function () { return s; }; }
      if (c === "`") return template();
      if (/\d/.test(c) || (c === "." && /\d/.test(src[i + 1] || ""))) {
        RX_NUMBER.lastIndex = i; const m = RX_NUMBER.exec(src); if (!m) bail();
        i += m[0].length;
        const t = m[0].replace(/_/g, "");
        const v = /n$/.test(t) ? BigInt(t.slice(0, -1)) : Number(t);
        return function () { return v; };
      }
      RX_WORD.lastIndex = i; const w = RX_WORD.exec(src);
      if (!w) bail();
      const name = w[0]; i += name.length;
      if (name === "true") return function () { return true; };
      if (name === "false") return function () { return false; };
      if (name === "null") return function () { return null; };
      if (name === "this") return function () { return W || bail(); };
      if (JS_KW_SET.has(name) && name !== "undefined") bail();
      ws(); if (src.startsWith("=>", i)) bail();
      const f = function () { return globalValue(name); };
      f.ident = name;
      return f;
    }
    function strLit() {
      const q = src[i]; let j = i + 1, out = "";
      while (j < n && src[j] !== q) {
        if (src[j] === "\n") bail();
        if (src[j] === "\\") {
          const e = src[j + 1], map = { n: "\n", t: "\t", r: "\r", "\\": "\\", "'": "'", "\"": "\"", "`": "`", "0": "\0" };
          if (!(e in map)) bail();
          out += map[e]; j += 2; continue;
        }
        out += src[j++];
      }
      if (j >= n) bail();
      i = j + 1; return out;
    }
    function template() {
      i++; const parts = []; let cur = "";
      while (i < n && src[i] !== "`") {
        if (src[i] === "\\") bail();
        if (src[i] === "$" && src[i + 1] === "{") {
          parts.push(cur); cur = ""; i += 2;
          const a = ternary(); if (!eat("}")) bail();
          parts.push(a); continue;
        }
        cur += src[i++];
      }
      if (i >= n) bail();
      i++; parts.push(cur);
      return function () { return parts.map(function (p) { if (typeof p === "string") return p; const v = p(); if (!isPrim(v) || typeof v === "symbol") bail(); return String(v); }).join(""); };
    }
    const fn = ternary();
    eat(";"); ws();
    if (i < n) bail();
    return fn;
  }
  function safeEval(code) {
    try { return { ok: true, value: parseExpr(code)() }; }
    catch (x) { return { ok: false }; }
  }
  function prevValue(v, depth) {
    try {
      const t = typeof v;
      if (v === null) return "null";
      if (t === "string") { const s = v.length > 300 ? v.slice(0, 300) + "…" : v; return depth ? "'" + s.replace(/\n/g, "\\n") + "'" : "'" + s.replace(/\n/g, "\\n") + "'"; }
      if (t === "bigint") return String(v) + "n";
      if (t === "symbol") return String(v);
      if (t !== "object" && t !== "function") return String(v);
      if (t === "function") { const nm = getProp(v, "name"); return "ƒ " + (typeof nm === "string" ? nm : "") + "()"; }
      const nt = getProp(v, "nodeType");
      if (typeof nt === "number") {
        if (nt === 9) return "#document";
        if (nt === 3) return "#text";
        if (nt !== 1) return String(getProp(v, "nodeName") || "Node");
        const id = getProp(v, "id"), cl = getProp(v, "className");
        return String(getProp(v, "localName") || "element") + (id ? "#" + id : "") + (typeof cl === "string" && cl.trim() ? "." + cl.trim().split(/\s+/).join(".") : "");
      }
      if (Array.isArray(v)) {
        if (depth > 0) return "Array(" + v.length + ")";
        const a = []; for (let q = 0; q < v.length && q < 8; q++) a.push(prevValue(v[q], depth + 1));
        return "(" + v.length + ") [" + a.join(", ") + (v.length > 8 ? ", …" : "") + "]";
      }
      const tag = Object.prototype.toString.call(v).slice(8, -1);
      const len = getProp(v, "length");
      if (typeof len === "number" && tag !== "Object" && tag !== "Window") return tag + "(" + len + ")";
      if (tag === "Window") return "Window";
      if (depth > 0) return tag === "Object" ? "{…}" : tag;
      const parts = [], ks = Object.keys(v);
      for (let q = 0; q < ks.length && parts.length < 6; q++) {
        const d = Object.getOwnPropertyDescriptor(v, ks[q]);
        parts.push(ks[q] + ": " + (d && "value" in d ? prevValue(waive(d.value), depth + 1) : "(…)"));
      }
      return (tag === "Object" ? "" : tag + " ") + "{" + parts.join(", ") + (ks.length > 6 ? ", …" : "") + "}";
    } catch (x) { return ""; }
  }
  let _prevT = null;
  function schedPreview() { clearTimeout(_prevT); _prevT = setTimeout(renderPreview, IS_MOBILE ? 120 : 50); }
  function renderPreview() {
    const code = replEl.value.trim();
    let text = "";
    if (SET.eagerEval !== false && code && code.length < 2000 && !/^\s*(?:\/\/|\/\*)/.test(code)) {
      const r = safeEval(code);
      if (r.ok) { text = prevValue(r.value, 0); if (text === code.replace(/;$/, "") || (r.value === undefined && !/undefined|void/.test(code))) text = ""; }
    }
    replPrev.textContent = text;
    replPrev.style.display = text ? "" : "none";
  }

  /* Editor */
  const PAIRS = { "(": ")", "[": "]", "{": "}", "\"": "\"", "'": "'", "`": "`" };
  let acItems = [], acIdx = -1, acMoved = false, acGhost = "", _edBusy = false;
  function refreshEd() {
    replHL.textContent = "";
    const v = replEl.value;
    paintCode(replHL, v);
    if (acGhost && replEl.selectionStart === v.length) replHL.appendChild(sp("mdt-repl-ghost", acGhost));
    replHL.appendChild(tx("​"));
  }
  function caretRect() {
    const pos = replEl.selectionStart;
    const w = document.createTreeWalker(replHL, NodeFilter.SHOW_TEXT);
    let left = pos, node;
    while ((node = w.nextNode())) {
      const len = node.nodeValue.length;
      if (left <= len) {
        const r = document.createRange();
        r.setStart(node, left); r.setEnd(node, left);
        const rc = r.getClientRects();
        if (rc.length) return rc[rc.length - 1];
        return r.getBoundingClientRect();
      }
      left -= len;
    }
    return replHL.getBoundingClientRect();
  }
  function keepCaretVisible() {
    const c = caretRect(), b = replEd.getBoundingClientRect();
    if (c.bottom > b.bottom) replEd.scrollTop += c.bottom - b.bottom + 2;
    else if (c.top < b.top) replEd.scrollTop -= b.top - c.top + 2;
  }
  function onEdit() {
    updateAC();
    refreshEd(); keepCaretVisible(); schedPreview();
  }
  function edInsert(text, back) {
    replEl.focus();
    _edBusy = true;
    let ok = false;
    try { ok = document.execCommand("insertText", false, text); } catch (x) {}
    if (!ok) replEl.setRangeText(text, replEl.selectionStart, replEl.selectionEnd, "end");
    _edBusy = false;
    if (back) { const p = replEl.selectionEnd - back; replEl.setSelectionRange(p, p); }
    ST.hidx = -1;
    onEdit();
  }
  function typeChar(ch) {
    const s = replEl.selectionStart, e = replEl.selectionEnd, v = replEl.value;
    const close = PAIRS[ch], isQuote = ch === "\"" || ch === "'" || ch === "`";
    if (s !== e && close) { const sel = v.slice(s, e); edInsert(ch + sel + close); replEl.setSelectionRange(s + 1, s + 1 + sel.length); refreshEd(); return true; }
    if (s !== e) return false;
    const open = replTokens(v.slice(0, s)).open, next = v[s] || "", prev = v[s - 1] || "";
    if (next === ch && (")]}".indexOf(ch) >= 0 || (isQuote && open))) { replEl.setSelectionRange(s + 1, s + 1); hideAC(); refreshEd(); schedPreview(); return true; }
    if (!close || open) return false;
    if (next && !/[\s)\]},;:.]/.test(next)) return false;
    if (isQuote && /[\w$]/.test(prev)) return false;
    edInsert(ch + close, 1);
    return true;
  }
  function smartNewline() {
    const s = replEl.selectionStart, v = replEl.value;
    const line = v.slice(v.lastIndexOf("\n", s - 1) + 1, s), ind = (line.match(/^[ \t]*/) || [""])[0];
    const prev = v.slice(0, s).replace(/[ \t]+$/, "").slice(-1), next = v[replEl.selectionEnd] || "";
    const opens = "([{".indexOf(prev) >= 0 && prev !== "";
    if (opens && next && PAIRS[prev] === next) { edInsert("\n" + ind + "  \n" + ind, ind.length + 1); return; }
    edInsert("\n" + ind + (opens ? "  " : ""));
  }
  function historyStep(dir) {
    if (dir > 0 && ST.hidx >= ST.history.length - 1) return;
    if (dir < 0 && ST.hidx < 0) return;
    if (ST.hidx === -1) ST.hdraft = replEl.value;
    ST.hidx += dir;
    replEl.value = ST.hidx < 0 ? (ST.hdraft || "") : (ST.history[ST.history.length - 1 - ST.hidx] || "");
    replEl.selectionStart = replEl.selectionEnd = replEl.value.length;
    hideAC(); refreshEd(); keepCaretVisible(); schedPreview();
  }
  replEl.addEventListener("beforeinput", function (e) {
    if (_edBusy || e.isComposing) return;
    if (e.inputType === "insertText" && e.data && e.data.length === 1) { if (typeChar(e.data)) e.preventDefault(); return; }
    if (e.inputType === "deleteContentBackward") {
      const v = replEl.value, se = replEl.selectionEnd;
      /* Phone keyboards (Gboard) first select the character to delete, so the caret is not collapsed here */
      const s = replEl.selectionStart === se ? se : (IS_MOBILE && se - replEl.selectionStart === 1 ? se : -1);
      if (s > 0 && PAIRS[v[s - 1]] && PAIRS[v[s - 1]] === v[s]) {
        e.preventDefault();
        replEl.setSelectionRange(s - 1, s + 1);
        _edBusy = true;
        let ok = false;
        try { ok = document.execCommand("delete"); } catch (x) {}
        if (!ok) replEl.setRangeText("", s - 1, s + 1, "end");
        _edBusy = false;
        onEdit();
      }
    }
  });
  /* Phone keyboards (Gboard) commit a bracket or quote inside the word being composed, with no plain "insertText":
     once the composition ends, redo that last character through typeChar so pairs still close and overtype. */
  if (IS_MOBILE) replEl.addEventListener("compositionend", function (e) {
    const ch = (e.data || "").slice(-1);
    if (!ch || (!PAIRS[ch] && ")]}".indexOf(ch) < 0)) return;
    setTimeout(function () {
      const s = replEl.selectionStart;
      if (s !== replEl.selectionEnd || s < 1 || replEl.value[s - 1] !== ch) return;
      replEl.setRangeText("", s - 1, s, "end");
      if (!typeChar(ch)) edInsert(ch);
    }, 0);
  });
  replEl.addEventListener("keydown", function (e) {
    const open = acItems.length && acPop.style.display === "flex";
    const atEnd = replEl.selectionStart === replEl.value.length && replEl.selectionEnd === replEl.value.length;
    if (open) {
      if (e.key === "ArrowDown") { e.preventDefault(); acIdx = acIdx >= acItems.length - 1 ? 0 : acIdx + 1; acMoved = true; updateACsel(); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); acIdx = acIdx <= 0 ? acItems.length - 1 : acIdx - 1; acMoved = true; updateACsel(); return; }
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); applyAC(acItems[Math.max(acIdx, 0)]); return; }
      if (e.key === "Enter" && !e.shiftKey && acMoved && acIdx >= 0) { e.preventDefault(); applyAC(acItems[acIdx]); return; }
      if (e.key === "ArrowRight" && atEnd && acGhost) { e.preventDefault(); applyAC(acItems[Math.max(acIdx, 0)]); return; }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); hideAC(); refreshEd(); return; }
    }
    if (e.key === " " && e.ctrlKey) { e.preventDefault(); updateAC(true); refreshEd(); return; }
    if (e.key === "Enter") {
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); runREPL(); return; }
      /* Like Chrome: a new line when the code is unfinished or the caret is not at the end */
      if (e.shiftKey || !atEnd || isIncomplete(replEl.value)) { e.preventDefault(); smartNewline(); return; }
      e.preventDefault(); runREPL(); return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const s = replEl.selectionStart, v = replEl.value, ls = v.lastIndexOf("\n", s - 1) + 1, sp2 = /^ {1,2}/.exec(v.slice(ls));
        if (sp2) { replEl.setRangeText("", ls, ls + sp2[0].length, "preserve"); onEdit(); }
      } else edInsert("  ");
      return;
    }
    if (e.key === "ArrowUp" && !replEl.value.slice(0, replEl.selectionStart).includes("\n")) { e.preventDefault(); historyStep(1); return; }
    if (e.key === "ArrowDown" && !replEl.value.slice(replEl.selectionEnd).includes("\n")) { e.preventDefault(); historyStep(-1); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") { e.preventDefault(); clearConsole(false); return; }
  });
  replEl.addEventListener("input", function () { if (!_edBusy) { ST.hidx = -1; onEdit(); } });
  let _lastCaret = -1;
  function caretMoved() {
    const p = replEl.selectionStart;
    if (p === _lastCaret) return;
    _lastCaret = p;
    if (acItems.length && !(acItems[0].start <= p && p === acItems[0].pos)) hideAC();
    refreshEd();
  }
  replEl.addEventListener("keyup", caretMoved);
  replEl.addEventListener("click", caretMoved);
  replEl.addEventListener("scroll", function () { replEl.scrollTop = 0; });
  replEl.addEventListener("focus", function () { replWrap.classList.add("kb"); syncPanelViewport(); });
  replEl.addEventListener("blur", function () { setTimeout(function () { if (SHADOW.activeElement !== replEl) { hideAC(); refreshEd(); replWrap.classList.remove("kb"); syncPanelViewport(); } }, 150); });
  /* autoHRepl keeps its name for the callers that set the value directly */
  function autoHRepl() { ST.hidx = -1; hideAC(); refreshEd(); keepCaretVisible(); schedPreview(); }
  function isIncomplete(code) {
    const sc = scanJS(code);
    return sc.depth > 0 || sc.unterminated;
  }

  /* Safari can pan and shrink the visual viewport independently of the layout
     viewport when its keyboard or browser controls move. */
  let viewportFrame = 0;
  let unfocusedViewport;
  let lastSourceEditor;
  let lastSourceEditorHeight = 0;
  function syncPanelViewport() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(() => {
      viewportFrame = 0;
      if (!visible || resizeGesture) return;
      const vv = window.visualViewport;
      const height = vv?.height || innerHeight;
      const top = vv?.offsetTop || 0;
      const pluginFocus = focusedPlugin();
      const active = SHADOW.activeElement || pluginFocus?.active;
      const focused = active?.matches("input, textarea, [contenteditable=true]");
      const unzoomedHeight = height * (vv?.scale || 1);
      if (!focused) unfocusedViewport = { width: innerWidth, height: unzoomedHeight };
      const referenceHeight = unfocusedViewport?.width === innerWidth ? unfocusedViewport.height : innerHeight;
      const keyboard = IS_MOBILE && Boolean(focused) && Math.max(innerHeight, referenceHeight) - unzoomedHeight >= 72;
      const sourceEditor = active?.matches(".mdt-snip-ta") ? active : null;
      const compactEditing = IS_MOBILE && Boolean(sourceEditor) && (keyboard || height < 420);
      const previousKeyboard = keyboardPanel;
      keyboardPanel = keyboard && active ? pluginFocus?.id || Object.keys(PANEL_MAP).find(id => PANEL_MAP[id].contains(active)) || "" : "";
      const changedOrientation = workspace.orient(workspaceLandscape(innerWidth, innerHeight, vv?.width || innerWidth));

      root.style.setProperty("--glow-view-top", top + "px");
      const left = vv?.offsetLeft || 0;
      const width = vv?.width || innerWidth;
      root.style.setProperty("--glow-view-left", left + "px");
      root.style.setProperty("--glow-view-width", width + "px");
      root.style.setProperty("--glow-view-bottom", Math.max(0, innerHeight - top - height) + "px");
      root.style.setProperty("--glow-view-full-height", height + "px");
      root.style.setProperty("--glow-view-height", Math.floor(height * 0.94) + "px");
      root.style.setProperty("--glow-view-min", Math.floor(Math.min(200, height * 0.8)) + "px");
      root.classList.toggle("glow-keyboard", keyboard);
      root.classList.toggle("glow-source-editing", compactEditing);
      if (htmlEditorOverlay?.isConnected) Object.assign(htmlEditorOverlay.style, {
        left: left + "px", top: top + "px", width: width + "px", height: height + "px",
      });

      if (changedOrientation) {
        if (workspace.enabled) portraitTab = ST.activeTab;
        restoreDockHeight();
        const target = workspace.enabled ? workspace.main : portraitTab;
        if (target && target !== ST.activeTab && visibleTabIds().includes(target)) switchTab(target, true);
        else syncWorkspacePanels();
      } else if (keyboardPanel !== previousKeyboard) syncWorkspacePanels();

      if (active === replEl) keepCaretVisible();
      if (sourceEditor) {
        const editorHeight = sourceEditor.clientHeight;
        if (sourceEditor !== lastSourceEditor || editorHeight < lastSourceEditorHeight) keepSourceCaretVisible(sourceEditor);
        lastSourceEditorHeight = editorHeight;
      }
      lastSourceEditor = sourceEditor;
      if (!keyboard && !compactEditing) {
        const spacer = workspace.enabled && root.dataset.glowDock !== "bottom" && !SET.panelMaximized ? 0 : root.offsetHeight;
        if (spacer !== desiredSpacerHeight) applyBodyPadding(spacer);
      }
      updateSel();
      if (panelShown("ua")) renderUA();
      syncPageLayers();
    });
  }
  function keepSourceCaretVisible(editor) {
    if (editor.selectionStart !== editor.selectionEnd || !editor.clientHeight) return;
    const style = getComputedStyle(editor);
    const lineHeight = parseFloat(style.lineHeight);
    const line = editor.value.slice(0, editor.selectionStart).split("\n").length - 1;
    const top = parseFloat(style.paddingTop) + line * lineHeight;
    if (top < editor.scrollTop) editor.scrollTop = top;
    else if (top + lineHeight > editor.scrollTop + editor.clientHeight) {
      editor.scrollTop = top + lineHeight - editor.clientHeight;
    }
  }
  window.visualViewport?.addEventListener("resize", syncPanelViewport, { passive: true });
  window.visualViewport?.addEventListener("scroll", syncPanelViewport, { passive: true });
  window.addEventListener("resize", syncPanelViewport, { passive: true });
  SHADOW.addEventListener("focusin", syncPanelViewport);
  SHADOW.addEventListener("focusout", syncPanelViewport);
  /* Key row for phones: what a soft keyboard hides, one tap away. */
  [["Tab", "tab"], ["↑", "up"], ["↓", "down"], ["←", "left"], ["→", "right"], "(", ")", "{", "}", "[", "]", "\"", "'", "`", ".", "=", ";", ",", ":", "=>", "$", "!", "?", "+", "-", "*", "/", "<", ">", "&", "|"].forEach(function (k) {
    const lab = Array.isArray(k) ? k[0] : k, act = Array.isArray(k) ? k[1] : null;
    const b = el("button", "mdt-key" + (act ? " nav" : "")); b.type = "button"; b.textContent = lab; b.dataset.k = act || lab;
    b.addEventListener("mousedown", function (e) { e.preventDefault(); });
    b.addEventListener("click", function (e) {
      e.preventDefault(); replEl.focus();
      const s = replEl.selectionStart;
      if (act === "tab") { if (acItems.length && acPop.style.display === "flex") applyAC(acItems[Math.max(acIdx, 0)]); else edInsert("  "); }
      else if (act === "up") historyStep(1);
      else if (act === "down") historyStep(-1);
      else if (act === "left") { replEl.setSelectionRange(Math.max(0, s - 1), Math.max(0, s - 1)); caretMoved(); }
      else if (act === "right") {
        if (acGhost && s === replEl.value.length) applyAC(acItems[Math.max(acIdx, 0)]);
        else { replEl.setSelectionRange(s + 1, s + 1); caretMoved(); }
      }
      else if (lab.length > 1 || !typeChar(lab)) edInsert(lab);
    });
    replKeys.appendChild(b);
  });
  /* Click on the empty part of the console: back to the prompt, like Chrome (not on phones: no surprise keyboard). */
  if (!IS_MOBILE) {
    conOuter.addEventListener("click", function (e) {
      if (e.target !== conOuter && e.target !== logWrap) return;
      const sel = SHADOW.getSelection ? SHADOW.getSelection() : window.getSelection();
      if (sel && String(sel).length) return;
      replEl.focus();
    });
  }

  /* Property names of a page value, walking the prototype chain. Accessors
     defined by page scripts are never invoked (no side effects). */
  function propNames(obj) {
    const out = new Set(); let o = obj, guard = 0;
    while (o && guard++ < 12 && out.size < 3000) {
      try { Object.getOwnPropertyNames(o).forEach(function (k) { out.add(k); }); } catch (x) { break; }
      try { o = Object.getPrototypeOf(o); } catch (x) { break; }
    }
    return Array.from(out);
  }
  function descOf(obj, k) {
    let o = obj, g = 0, d = null;
    try { while (o && g++ < 12 && !(d = Object.getOwnPropertyDescriptor(o, k))) o = Object.getPrototypeOf(o); } catch (x) { return null; }
    return d;
  }
  /* Start of the expression that ends at the end of s (for completions after a dot). */
  function exprStart(s) {
    let j = s.length;
    const matchBack = function (e) {
      const opn = { ")": "(", "]": "[", "}": "{" };
      const stack = [s[e]]; let q = e - 1;
      while (q >= 0) {
        const c = s[q];
        if (c === "\"" || c === "'" || c === "`") { let z = q - 1; while (z >= 0 && (s[z] !== c || s[z - 1] === "\\")) z--; if (z < 0) return -1; q = z - 1; continue; }
        if (opn[c]) stack.push(c);
        else if (c === opn[stack[stack.length - 1]]) { stack.pop(); if (!stack.length) return q; }
        q--;
      }
      return -1;
    };
    while (j > 0) {
      const c = s[j - 1];
      if (/[\w$]/.test(c)) {
        while (j > 0 && /[\w$]/.test(s[j - 1])) j--;
        if (s[j - 1] === ".") { j--; if (s[j - 1] === "?") j--; continue; }
        return j;
      }
      if (c === ")" || c === "]") { j = matchBack(j - 1); if (j < 0) return -1; if (j > 0 && /[\w$)\]]/.test(s[j - 1])) continue; return j; }
      if (c === "\"" || c === "'") { let z = j - 2; while (z >= 0 && (s[z] !== c || s[z - 1] === "\\")) z--; return z; }
      return j === s.length ? -1 : j;
    }
    return j;
  }
  function updateAC(force) {
    acGhost = "";
    const pos = replEl.selectionStart, before = replEl.value.slice(0, pos);
    if (pos !== replEl.selectionEnd || replTokens(before).open) { hideAC(); return; }
    const pm = /[A-Za-z_$][\w$]*$/.exec(before);
    const partial = pm ? pm[0] : "";
    const head = before.slice(0, pos - partial.length);
    let baseExpr = null;
    if (/\.$/.test(head) && !/\.\.$/.test(head)) {
      const b = head.replace(/\??\.$/, ""), st = exprStart(b);
      if (st < 0) { hideAC(); return; }
      baseExpr = b.slice(st);
      if (/^\d+$/.test(baseExpr)) { hideAC(); return; }
    } else if (/\d$/.test(head) && partial) { hideAC(); return; }
    if (!baseExpr && !partial && !force) { hideAC(); return; }
    let pool = [];
    if (!baseExpr) {
      if (ST.acHistory) ST.history.slice(-50).reverse().forEach(function (h) { if (partial && h.startsWith(partial) && h !== partial && h.length < 80 && head.trim() === "") pool.push({ word: h, type: "history", replaceAll: true }); });
      CL_NAMES.forEach(function (w) { pool.push({ word: w, type: "command" }); });
      JS_KEYWORDS.forEach(function (w) { pool.push({ word: w, type: "keyword" }); });
      if (W) { try { propNames(W).forEach(function (w) { pool.push({ word: w, type: /^[A-Z]/.test(w) ? "class" : "global" }); }); } catch (x) {} }
    } else {
      const r = safeEval(baseExpr);
      if (!r.ok || r.value === null || r.value === undefined) { hideAC(); return; }
      const obj = isPrim(r.value) ? Object(r.value) : r.value;
      let own = new Set();
      try { Object.getOwnPropertyNames(obj).forEach(function (k) { own.add(k); }); } catch (x) {}
      propNames(obj).forEach(function (w) {
        if (!/^[A-Za-z_$][\w$]*$/.test(w)) return;
        const d = descOf(obj, w);
        pool.push({ word: w, type: d && typeof d.value === "function" ? "method" : "property", own: own.has(w) });
      });
    }
    const seen = new Set(), pl = partial.toLowerCase();
    let cands = pool.filter(function (c) {
      if (seen.has(c.word)) return false;
      const ok = c.replaceAll ? c.word.startsWith(partial) : (partial ? c.word.toLowerCase().startsWith(pl) : !c.word.startsWith("_"));
      if (ok) seen.add(c.word);
      return ok && c.word !== partial;
    });
    cands.sort(function (a, b) {
      const ap = a.word.startsWith(partial) ? 0 : 1, bp = b.word.startsWith(partial) ? 0 : 1;
      if (ap !== bp) return ap - bp;
      if (!!b.own !== !!a.own) return (b.own ? 1 : 0) - (a.own ? 1 : 0);
      return a.word.length - b.word.length || a.word.localeCompare(b.word);
    });
    cands = cands.slice(0, 500);
    if (!cands.length) { hideAC(); return; }
    acItems = cands.map(function (c) { return Object.assign({ start: pos - partial.length, pos: pos, typed: partial }, c); });
    acIdx = IS_MOBILE ? -1 : 0; acMoved = false; _lastCaret = pos;
    acPop.textContent = "";
    acItems.forEach(function (c, i) {
      const d = el("div", "mdt-ac-item" + (i === acIdx ? " sel" : ""));
      const nm = el("span", "mdt-ac-name");
      if (partial) { nm.appendChild(sp("mdt-ac-hit", c.word.slice(0, partial.length))); nm.appendChild(tx(c.word.slice(partial.length))); } else nm.textContent = c.word;
      d.appendChild(nm);
      d.appendChild(sp("mdt-ac-type", c.type));
      d.addEventListener("mousedown", function (ev) { ev.preventDefault(); applyAC(c); });
      acPop.appendChild(d);
    });
    acPop.style.display = "flex";
    setGhost();
    placeAC(partial.length);
  }
  function setGhost() {
    const c = acItems[Math.max(acIdx, 0)];
    acGhost = c && replEl.selectionStart === replEl.value.length && c.word.startsWith(c.typed) ? c.word.slice(c.typed.length) : "";
  }
  function placeAC(chars) {
    refreshEd();
    const c = caretRect(), w = replWrap.getBoundingClientRect(), box = conOuter.getBoundingClientRect();
    const above = c.top - box.top, below = box.bottom - c.bottom, want = IS_MOBILE ? 200 : 216;
    const up = above >= want || above >= below;
    acPop.style.maxHeight = Math.max(80, Math.min(want, (up ? above : below) - 4)) + "px";
    if (up) { acPop.style.bottom = (w.bottom - c.top + 1) + "px"; acPop.style.top = "auto"; }
    else { acPop.style.top = (c.bottom - w.top + 1) + "px"; acPop.style.bottom = "auto"; }
    if (IS_MOBILE) { acPop.style.left = "0"; acPop.style.right = "0"; return; }
    const fs = parseFloat(getComputedStyle(replEl).fontSize) || 11;
    const pw = Math.min(460, w.width - 8), x = c.left - w.left - chars * fs * 0.6 - 8;
    acPop.style.right = "auto"; acPop.style.maxWidth = pw + "px";
    acPop.style.left = Math.max(0, Math.min(x, w.width - 240)) + "px";
  }
  function updateACsel() {
    acPop.querySelectorAll(".mdt-ac-item").forEach(function (n, i) { n.classList.toggle("sel", i === acIdx); if (i === acIdx) n.scrollIntoView({ block: "nearest" }); });
    setGhost(); refreshEd();
  }
  function applyAC(c) {
    const pos = replEl.selectionStart;
    replEl.setSelectionRange(c.start, pos);
    hideAC();
    edInsert(c.word);
    hideAC(); refreshEd();
  }
  function hideAC() { acPop.style.display = "none"; acItems = []; acIdx = -1; acMoved = false; acGhost = ""; }

  function runREPL() {
    const code = replEl.value.trim(); if (!code) return;
    addLog({ type: "input", msg: code });
    if (ST.history[ST.history.length - 1] !== code) ST.history.push(code);
    if (ST.history.length > 300) ST.history.shift();
    saveHistory();
    ST.hidx = -1; ST.hdraft = ""; replEl.value = ""; autoHRepl(); clearTimeout(_prevT); renderPreview();
    logWrap.scrollTop = logWrap.scrollHeight;
    evaluate(code).then(function (r) {
      if (r.ok) { ST.lastResult = r.value; addLog({ type: "result", args: [r.value] }); }
      else addLog({ type: "error", msg: "Uncaught " + errText(r.error), stk: r.stack || "" });
    });
  }
  function errText(e) {
    if (e === undefined || e === null) return String(e);
    try {
      if (typeof e === "object" && "message" in e) return (e.name || "Error") + ": " + e.message;
    } catch (x) {}
    try { return String(e); } catch (x) { return "Error"; }
  }

  // Console input is evaluated only with the page’s own JavaScript permissions.
  /* Minimal JS scanner: string/template/comment/regex aware. Returns the
     top-level statement boundaries, bracket depth and `await` usage. */
  function scanJS(src) {
    const res = { bounds: [0], depth: 0, unterminated: false, hasAwait: false, hasAsync: false };
    const n = src.length; let i = 0, depth = 0, prev = "";
    const tmpl = [];   // brace depth at which a template ${ … } started
    const REGEX_PREV = /^(?:|punc|kw)$/;
    while (i < n) {
      const c = src[i], c2 = src[i + 1];
      if (c === "/" && c2 === "/") { const e = src.indexOf("\n", i); i = e < 0 ? n : e; continue; }
      if (c === "/" && c2 === "*") { const e = src.indexOf("*/", i + 2); if (e < 0) { res.unterminated = true; i = n; } else i = e + 2; continue; }
      if (c === "'" || c === "\"") {
        let j = i + 1;
        while (j < n && src[j] !== c) { if (src[j] === "\\") j++; else if (src[j] === "\n") break; j++; }
        if (j >= n || src[j] !== c) res.unterminated = true;
        i = j + 1; prev = "word"; continue;
      }
      if (c === "`" || (c === "}" && tmpl.length && tmpl[tmpl.length - 1] === depth)) {
        if (c === "}") { tmpl.pop(); }
        let j = i + 1, closed = false;
        while (j < n) {
          if (src[j] === "\\") { j += 2; continue; }
          if (src[j] === "`") { closed = true; j++; break; }
          if (src[j] === "$" && src[j + 1] === "{") { tmpl.push(depth); j += 2; closed = "expr"; break; }
          j++;
        }
        if (!closed) res.unterminated = true;
        i = j; prev = closed === "expr" ? "punc" : "word"; continue;
      }
      if (c === "/" && REGEX_PREV.test(prev)) {
        let j = i + 1, cls = false;
        while (j < n) {
          const d = src[j];
          if (d === "\\") { j += 2; continue; }
          if (d === "\n") break;
          if (d === "[") cls = true; else if (d === "]") cls = false;
          else if (d === "/" && !cls) { j++; break; }
          j++;
        }
        while (j < n && /[a-z]/i.test(src[j])) j++;
        i = j; prev = "word"; continue;
      }
      if (c === "(" || c === "[" || c === "{") { depth++; prev = "punc"; i++; continue; }
      if (c === ")" || c === "]" || c === "}") {
        depth--; i++; prev = "close";
        if (c === "}" && depth === 0) res.bounds.push(i);
        continue;
      }
      if (c === ";" && depth === 0) { i++; res.bounds.push(i); prev = "punc"; continue; }
      if (c === "\n" && depth === 0) { res.bounds.push(-(i + 1)); i++; continue; }    // candidate (ASI)
      if (/[A-Za-z_$]/.test(c)) {
        let j = i + 1; while (j < n && /[\w$]/.test(src[j])) j++;
        const w = src.slice(i, j);
        if (w === "await") res.hasAwait = true;
        if (w === "async") res.hasAsync = true;
        prev = /^(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/.test(w) ? "kw" : "word";
        i = j; continue;
      }
      if (/\s/.test(c)) { i++; continue; }
      prev = "punc"; i++;
    }
    res.depth = depth;
    return res;
  }
  const STMT_KW = /^(var|let|const|function|async\s+function|class|if|for|while|do|switch|try|throw|return|import|export|break|continue|else|catch|finally|debugger|label\s*:)\b/;
  /* Split code into { prefix, last, hoisted } for the REPL wrappers. */
  function prepareCode(code) {
    let src = code;
    // `{a: 1}` typed alone is an object literal in Chrome's console
    if (/^\s*\{[\s\S]*\}\s*$/.test(src) && !/^\s*\{\s*(?:let|const|var|if|for|while|function)\b/.test(src)) {
      const sc0 = scanJS(src);
      if (sc0.bounds.filter(function (b) { return b > 0 && b < src.trimEnd().length; }).length === 0) src = "(" + src + ")";
    }
    const sc = scanJS(src);
    // Resolve ASI candidates: a newline ends a statement unless the line
    // before ends with an operator or the next line starts with one.
    const bounds = [];
    sc.bounds.forEach(function (b) {
      if (b >= 0) { bounds.push(b); return; }
      const at = -b;
      const before = src.slice(0, at - 1).replace(/\s+$/, "");
      const after = src.slice(at).replace(/^\s+/, "");
      if (!before || !after) return;
      if (/[([{,;:?=+\-*/%&|^!~<>.]$/.test(before) || /\b(?:return|typeof|new|in|of|instanceof)$/.test(before)) return;
      if (/^[)\]}.,?:=+\-*/%&|^<>`(\[]/.test(after) || /^(?:in|of|instanceof)\b/.test(after)) return;
      bounds.push(at);
    });
    bounds.sort(function (a, b) { return a - b; });
    // Statement segments
    const segs = [];
    for (let k = 0; k < bounds.length; k++) {
      const s = bounds[k], e = k + 1 < bounds.length ? bounds[k + 1] : src.length;
      if (e > s && src.slice(s, e).trim()) segs.push({ s: s, e: e });
    }
    // Hoist top-level let/const/class into var so they persist
    let hoisted = "", cursor = 0;
    segs.forEach(function (g) {
      const text = src.slice(g.s, g.e);
      const lead = text.match(/^\s*/)[0].length;
      const at = g.s + lead;
      const rest = src.slice(at, g.e);
      let m;
      if ((m = /^(let|const)(?=[\s[{])/.exec(rest))) { hoisted += src.slice(cursor, at) + "var"; cursor = at + m[1].length; }
      else if ((m = /^class\s+([A-Za-z_$][\w$]*)/.exec(rest))) { hoisted += src.slice(cursor, at) + "var " + m[1] + " = "; cursor = at; }
    });
    hoisted += src.slice(cursor);
    // Last expression statement (for modes that cannot use eval's completion value)
    let prefix = hoisted, last = "";
    if (segs.length) {
      const g = segs[segs.length - 1];
      const lastText = src.slice(g.s, g.e).trim().replace(/;\s*$/, "");
      if (lastText && !STMT_KW.test(lastText) && !/^\{/.test(lastText) && !/^[A-Za-z_$][\w$]*\s*:(?!:)/.test(lastText)) {
        // An expression statement is never rewritten by the hoisting step, so
        // it is exactly the tail of `hoisted`.
        prefix = hoisted.slice(0, hoisted.length - (src.length - g.s));
        last = lastText;
      }
    }
    return { src: src, hoisted: hoisted, prefix: prefix, last: last, hasAwait: sc.hasAwait && !sc.hasAsync };
  }

  function makeCommandLineAPI() {
    const target = Object.create(null);
    function val(name, value) { if (!(name in W)) target[name] = value; }
    const def = val;
    val("$0", ST.domSel || undefined);
    val("$_", ST.lastResult);
    def("$", function (sel, root) { return (root || document).querySelector(sel); });
    def("$$", function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); });
    def("$x", function (xp, root) {
      const out = []; const r = document.evaluate(xp, root || document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      for (let i = 0; i < r.snapshotLength; i++) out.push(r.snapshotItem(i));
      return out;
    });
    def("copy", function (v) { const w = waive(v); return copyText(typeof w === "string" ? w : (INS ? INS.toJSON(w) : String(w))); });
    def("inspect", function (v) { const x = (v); if (x && x.nodeType === 1) { switchTab("elements"); renderDom(document.documentElement, x); selectDomNode(x); } else logMsg("result", INS ? INS.summary(waive(v), 0) : String(v)); });
    def("clear", function () { clearConsole(false); });
    def("keys", function (o) { return W.Object.keys(o); });
    def("values", function (o) { return W.Object.values(o); });
    def("dir", function (o) { addLog({ type: "log", args: [waive(o)], expand: true }); });
    def("table", function (o, cols) { addLog({ type: "log", args: [waive(o), waive(cols)], table: true }); });
    def("monitorEvents", function (node, types) { monitorEvents((node), waive(types)); });
    def("unmonitorEvents", function (node) { unmonitorEvents((node)); });
    def("getEventListeners", function (node) {
      const recs = HOOKS && HOOKS.listenersFor ? HOOKS.listenersFor((node)) : [];
      const o = Object.create(null);
      recs.forEach(function (r) {
        if (!o[r.type]) o[r.type] = [];
        const item = { useCapture: r.capture, once: r.once, passive: r.passive, type: r.type };
        try { item.listener = r.listener; } catch (x) {}
        o[r.type].push(item);
      });
      return o;
    });
    return target;
  }

  const _monitored = new Map();
  function monitorEvents(node, types) {
    const groups = { mouse: ["click","dblclick","mousedown","mouseup","mouseover","mouseout","mousemove","wheel"], key: ["keydown","keyup","keypress","input"], touch: ["touchstart","touchmove","touchend","touchcancel"], pointer: ["pointerdown","pointerup","pointermove","pointercancel"], control: ["resize","scroll","zoom","focus","blur","select","change","submit","reset"] };
    let list = [];
    [].concat(types || ["mouse","key","touch","control"]).forEach(function (t) { list = list.concat(groups[t] || [t]); });
    unmonitorEvents(node);
    const fn = ev => { if (!closed) addLog({ type: "log", args: [ev.type + ":", waive(ev)] }); };
    list = [...new Set(list)].filter(type => typeof type === "string");
    list.forEach(type => node.addEventListener(type, fn, { capture: true, passive: true }));
    _monitored.set(node, { fn: fn, list: list });
    logMsg("info", "Monitoring " + list.length + " event types on <" + (node.localName || "node") + ">");
  }
  function unmonitorEvents(node) {
    const m = _monitored.get(node); if (!m) return;
    m.list.forEach(function (t) { node.removeEventListener(t, m.fn, true); });
    _monitored.delete(node);
  }

  async function evaluate(code) {
    const prep = prepareCode(code);
    const key = "__glowConsole_" + Math.random().toString(36).slice(2);
    const scope = "with (window[" + JSON.stringify(key) + "])";
    try {
      window[key] = makeCommandLineAPI();
      const expression = prep.hasAwait
        ? "(async () => { " + scope + " {\n" + prep.prefix + "\n;return (" + (prep.last || "void 0") + "\n);\n} })()"
        : scope + " {\n" + prep.hoisted + "\n}";
      const result = (0, eval)(expression);
      const value = prep.hasAwait ? await result : result;
      return { ok: true, value };
    } catch (error) {
      if (error?.name === "EvalError") {
        return { ok: false, error: new Error("Safari or this page’s Content Security Policy blocked Console evaluation.") };
      }
      return { ok: false, error };
    } finally {
      delete window[key];
    }
  }

  // Network records from the page’s resource timing, Fetch, XHR, and WebSocket APIs.
  ST.netById = new Map();
  let _netNeedFull = true, _netRenderIdx = 0;
  const _netDirty = new Set();
  let _netTokens = [];
  let networkRevision = 0;
  const networkDisplayCache = new WeakMap();
  const graphqlInputs = new WeakMap();
  function networkDisplay(entry) {
    if (!SET.maskCredentials) return entry;
    if (!networkDisplayCache.has(entry)) networkDisplayCache.set(entry, maskedNetwork(entry));
    return networkDisplayCache.get(entry);
  }
  function setMask(value) {
    SET.maskCredentials = ST.maskCredentials = value;
    if (conChecks.maskCredentials) conChecks.maskCredentials.checked = value;
    maskButton.classList.toggle("on", value);
    maskButton.setAttribute("aria-pressed", String(value));
    void glowRuntime.send({ action: "setMask", enabled: value });
    _netNeedFull = true;
    schedNet();
    if (ST.netSel) renderNetDetail();
    if (panelShown("storage")) loadAppSection(appCurrentSection);
  }
  function closeNetDetail() {
    netDetail.classList.remove("on");
    ST.netSel = null;
    glowRuntime.context.select("request", null);
    netDetBody.textContent = "";
    netList.querySelector(".mdt-net-row.sel")?.classList.remove("sel");
  }
  function onNetBatch(list, removed = []) {
    networkRevision++;
    if (removed.length) {
      const ids = new Set(removed);
      const retained = [];
      let removedBeforeCursor = 0;
      for (let i = 0; i < ST.net.length; i++) {
        const entry = ST.net[i];
        if (!ids.has(entry.id)) retained.push(entry);
        else {
          if (i < _netRenderIdx) removedBeforeCursor++;
          ST.netById.delete(entry.id);
          _netDirty.delete(entry);
          netRowMap.get(entry.id)?.remove();
          netRowMap.delete(entry.id);
          if (ST.netSel === entry) closeNetDetail();
        }
      }
      ST.net = retained;
      _netRenderIdx -= removedBeforeCursor;
    }
    for (const incoming of list) {
      let entry = ST.netById.get(incoming.id);
      if (!entry) {
        entry = incoming;
        ST.net.push(entry);
        ST.netById.set(entry.id, entry);
      } else {
        Object.assign(entry, incoming);
        networkDisplayCache.delete(entry);
        _netDirty.add(entry);
      }
      if (!entry.graphql || graphqlInputs.get(entry) !== entry.reqBody) {
        graphqlInputs.set(entry, entry.reqBody);
        entry.graphql = observedGraphQLOperations(entry.reqBody, entry.url);
      }
      if (entry.historical || closed) continue;
      if (!entry.pending && !entry._logged) {
        const display = networkDisplay(entry);
        const kind = entry.type === "xhr" || entry.type === "fetch";
        if (entry.error || entry.status != null || (!kind && !entry.opaque)) entry._logged = true;
        if (entry.error && entry.error !== "Aborted" && ST.showNetErrors) {
          logMsg("error", (display.method || display.type) + " " + display.url + " · " + entry.error, "", { _net: true });
        } else if (entry.status >= 400 && ST.showNetErrors) {
          logMsg("error", (display.method || display.type) + " " + display.url + " · HTTP " + entry.status, "", { _net: true });
        } else if (entry._logged && SET.logXHR && kind && !entry.error) {
          logMsg("log", display.type + " finished loading: " + display.url, "", { _net: true });
        }
      }
      checkXhrLogpoints(entry);
    }
    if (ST.netCount !== ST.net.length) {
      ST.netCount = ST.net.length;
      updateBadges();
    }
    schedNet();
  }
  function statusText(e) {
    const m = /^\S+\s+\d+\s+(.*)$/.exec(e.statusText || "");
    return m ? m[1] : e.statusText || "";
  }
  let _nt = null;
  function schedNet() {
    if (_nt) return;
    _nt = requestAnimationFrame(function () { _nt = null; if (visible && panelShown("network")) flushNet(); });
  }
  function netPasses(n) {
    const tf = ST.netTypeFilter;
    if (tf !== "all") {
      if (tf === "xhr") { if (n.type !== "xhr" && n.type !== "fetch") return false; }
      else if (tf === "other") { if (["xhr","fetch","script","css","img","doc","font","media","ws","sse","beacon","form"].indexOf(n.type) >= 0) return false; }
      else if (n.type !== tf) return false;
    }
    if (!_netTokens.length) return true;
    const display = networkDisplay(n);
    return _netTokens.every(function (tok) {
      if (!tok) return true;
      let neg = false; if (tok[0] === "-" && tok.length > 1) { neg = true; tok = tok.slice(1); }
      let ok;
      const m = /^(status-code|status|method|domain|mime-type|larger-than|source|graphql):(.+)$/.exec(tok);
      if (m) {
        const v = m[2];
        if (m[1] === "status" || m[1] === "status-code") ok = /^[1-5]xx$/.test(v) ? String(n.status ?? "").startsWith(v[0]) : String(n.status ?? (n.error ? "error" : n.pending ? "pending" : "unavailable")) === v;
        else if (m[1] === "source") ok = [n.source, n.timingSource].filter(Boolean).join(" ").toLowerCase().includes(v);
        else if (m[1] === "graphql") ok = Boolean(n.graphql?.some(op => v === "true" || [op.type, op.name].some(label => label.toLowerCase().includes(v))));
        else if (m[1] === "method") ok = n.method.toLowerCase() === v;
        else if (m[1] === "domain") { try { ok = new URL(n.url).hostname.indexOf(v.replace(/^\*\.?/, "")) >= 0; } catch (x) { ok = false; } }
        else if (m[1] === "mime-type") ok = (n.mime || "").toLowerCase().includes(v);
        else { const lim = /^(\d+(?:\.\d+)?)(k(?:i?b)?|m(?:i?b)?|b)?$/.exec(v); ok = Boolean(lim && n.size != null && n.size > Number(lim[1]) * (lim[2]?.startsWith("k") ? 1024 : lim[2]?.startsWith("m") ? 1048576 : 1)); }
      } else ok = display.url.toLowerCase().includes(tok);
      return neg ? !ok : ok;
    });
  }
  const netRowMap = new Map();
  function renderNet() {
    _netNeedFull = false; _netDirty.clear();
    const scrollTop = netList.scrollTop;
    const stick = scrollTop + netList.clientHeight >= netList.scrollHeight - 40;
    netList.textContent = ""; netRowMap.clear();
    const frag = document.createDocumentFragment();
    ST.net.forEach(function (n) { if (netPasses(n)) { const r = buildNetRow(n); netRowMap.set(n.id, r); frag.appendChild(r); } });
    netList.appendChild(frag);
    _netRenderIdx = ST.net.length;
    netList.scrollTop = stick ? netList.scrollHeight : scrollTop;
    updateNetSummary();
  }
  function flushNet() {
    if (_netNeedFull) return renderNet();
    const stick = netList.scrollTop + netList.clientHeight >= netList.scrollHeight - 40;
    const selectionChanged = ST.netSel && _netDirty.has(ST.netSel);
    const pendingAdditions = new Set(ST.net.slice(_netRenderIdx));
    for (const entry of _netDirty) {
      const row = netRowMap.get(entry.id);
      const passes = netPasses(entry);
      if (row && !passes) { row.remove(); netRowMap.delete(entry.id); }
      else if (row) {
        const fresh = buildNetRow(entry);
        if (row.textContent !== fresh.textContent || row.className !== fresh.className) {
          row.replaceWith(fresh);
          netRowMap.set(entry.id, fresh);
        }
      } else if (passes && !pendingAdditions.has(entry)) {
        // A pending request can start matching a status/size filter on completion.
        return renderNet();
      }
    }
    _netDirty.clear();
    if (_netRenderIdx < ST.net.length) {
      const frag = document.createDocumentFragment();
      for (let i = _netRenderIdx; i < ST.net.length; i++) { const n = ST.net[i]; if (netPasses(n)) { const r = buildNetRow(n); netRowMap.set(n.id, r); frag.appendChild(r); } }
      _netRenderIdx = ST.net.length;
      netList.appendChild(frag);
    }
    if (selectionChanged) renderNetDetail(true);
    if (stick) netList.scrollTop = netList.scrollHeight;
    updateNetSummary();
  }
  function updateNetSummary() {
    if (!netSummary) return;
    let shown = 0, bytes = 0, known = 0, first = Infinity, last = 0;
    ST.net.forEach(function (n) {
      if (!netPasses(n)) return;
      shown++; if (n.size != null) { known++; bytes += n.size; }
      if (n.t0 < first) first = n.t0; const end = n.tEnd || n.t0; if (end > last) last = end;
    });
    netSummary.textContent = shown + " / " + ST.net.length + " requests · " + fmtBytes(known ? bytes : null) + " transferred" + (known && known < shown ? " (partial)" : "") + (shown ? " · " + Math.max(0, Math.round(last - first)) + " ms" : "");
  }
  const TYPE_ICONS = { xhr:"📡", fetch:"🛰", script:"📜", css:"🎨", img:"🖼", font:"🔤", media:"🎬", ws:"🔌", doc:"📄", iframe:"🪟", ping:"📍", manifest:"📋", other:"↗" };
  function buildNetRow(entry) {
    const n = networkDisplay(entry);
    const row = el("div", "mdt-net-row" + (n.pending ? " pend" : "") + (n.error || n.status >= 400 ? " err" : "") + (ST.netSel === entry ? " sel" : ""));
    row.appendChild(sp("nc-ico", TYPE_ICONS[n.type] || "↗"));
    const mc = ["GET","POST","PUT","DELETE","PATCH"].indexOf(n.method) >= 0 ? n.method : "X";
    row.appendChild(sp("mdt-method mdt-m-" + mc, n.method ? n.method.slice(0, 10) : "—"));
    const stEl = el("span");
    if (n.error) { stEl.textContent = "ERR"; stEl.className = "mdt-st-5"; stEl.title = n.error; }
    else if (n.pending && !n.status) { stEl.textContent = "…"; stEl.className = "mdt-st-x"; }
    else if (n.status) { stEl.textContent = n.status; stEl.className = "mdt-st-" + (n.status < 300 ? "2" : n.status < 400 ? "3" : n.status < 500 ? "4" : "5"); }
    else stEl.textContent = "—";
    row.appendChild(stEl);
    let name = n.url, host = "";
    try { const u = new URL(n.url); name = (u.pathname.split("/").pop() || u.hostname) + (u.search ? u.search.slice(0, 40) : ""); host = u.hostname; } catch (x) {}
    const nameEl = el("span", "nc-name"); nameEl.textContent = name; nameEl.title = n.url + (host ? "\n" + host : ""); row.appendChild(nameEl);
    const typeEl = el("span", "nc-dim"); typeEl.textContent = n.type + (n.fromCache ? " · cache" : ""); row.appendChild(typeEl);
    const sizeEl = el("span", "nc-dim"); sizeEl.textContent = n.fromCache && n.size <= 0 ? "(cache)" : fmtBytes(n.size); row.appendChild(sizeEl);
    const timeEl = el("span", "nc-time"); timeEl.textContent = n.dur != null ? n.dur + " ms" : n.pending ? "…" : "—"; row.appendChild(timeEl);
    row.addEventListener("click", function () {
      ST.netSel = entry;
      glowRuntime.context.select("request", entry.id);
      netList.querySelectorAll(".mdt-net-row.sel").forEach(function (r) { r.classList.remove("sel"); });
      row.classList.add("sel");
      netDetail.classList.add("on");
      renderNetDetail();
    });
    return row;
  }

  function hdrVal(list, name) { const h = (list || []).find(function (x) { return x.name.toLowerCase() === name; }); return h ? h.value : ""; }
  function shellQuote(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
  function reqBodyText(n) {
    if (!n.reqBody) return "";
    if (n.reqBody.kind === "raw") return n.reqBody.data;
    if (n.reqBody.kind === "form") {
      const parts = [];
      Object.keys(n.reqBody.data).forEach(function (k) { [].concat(n.reqBody.data[k]).forEach(function (v) { parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(v)); }); });
      return parts.join("&");
    }
    return "";
  }
  function asCurl(n) {
    let s = "curl " + shellQuote(n.url);
    if (n.method !== "GET") s += " -X " + shellQuote(n.method);
    (n.reqHeaders || []).forEach(function (h) { if (!/^(host|content-length|connection)$/i.test(h.name)) s += " \\\n  -H " + shellQuote(h.name + ": " + h.value); });
    if (n.reqBody?.kind === "form") {
      for (const [key, values] of Object.entries(n.reqBody.data)) {
        for (const value of values) if (!value.startsWith("[file: ")) s += " --form-string " + shellQuote(key + "=" + value);
      }
      return s;
    }
    const b = reqBodyText(n); if (b) s += " \\\n  --data-raw " + shellQuote(b);
    return s;
  }
  function asFetch(n) {
    const headers = Object.create(null);
    (n.reqHeaders || []).forEach(function (h) { if (!/^(host|content-length|connection|cookie|user-agent|accept-encoding|origin|referer|sec-)/i.test(h.name)) headers[h.name] = h.value; });
    const init = { method: n.method, headers };
    const b = reqBodyText(n);
    if (n.reqBody?.kind === "form") {
      delete headers["content-type"];
      const fields = Object.entries(n.reqBody.data).flatMap(([key, values]) => values
        .filter(value => !value.startsWith("[file: ")).map(value => "body.append(" + JSON.stringify(key) + ", " + JSON.stringify(value) + ");"));
      return "const body = new FormData();\n" + fields.join("\n") + "\nfetch(" + JSON.stringify(n.url) + ", { ... " +
        JSON.stringify(init) + ", body });";
    }
    if (b && n.method !== "GET" && n.method !== "HEAD") init.body = b;
    if (hdrVal(n.reqHeaders, "cookie")) init.credentials = "include";
    return "fetch(" + JSON.stringify(n.url) + ", " + JSON.stringify(init, null, 2) + ");";
  }

  let detailRevision = 0;
  function renderNetDetail(keepScroll = false) {
    const entry = ST.netSel;
    if (!entry) return;
    const n = networkDisplay(entry);
    const revision = ++detailRevision;
    const scroll = keepScroll ? netDetBody.scrollTop : 0;
    netDetBody.textContent = "";
    const tab = ST.netDetTab;
    function drow(k, v, cls) { const r = el("div", "mdt-drow"); r.appendChild(sp("mdt-dk", k)); const vv = sp("mdt-dv" + (cls ? " " + cls : ""), v); r.appendChild(vv); netDetBody.appendChild(r); return vv; }
    function dsec(t, count) { const d = el("div", "mdt-dsec"); d.textContent = t + (count != null ? " (" + count + ")" : ""); netDetBody.appendChild(d); return d; }
    function hdrs(list) { (list || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (h) { const r = el("div", "mdt-drow"); r.appendChild(sp("mdt-dk mdt-hdr-name", h.name + ":")); r.appendChild(sp("mdt-dv mdt-hdr-val", h.value != null ? h.value : "(binary)")); netDetBody.appendChild(r); }); }
    function note(t) { const d = el("div", "mdt-net-note"); d.textContent = t; netDetBody.appendChild(d); return d; }

    // action bar
    const bar = el("div", "mdt-net-actions");
    [["Copy URL", function () { return n.url; }], ["Copy as cURL", function () { return asCurl(n); }], ["Copy as fetch", function () { return asFetch(n); }]].forEach(function (a) {
      const b = el("button", "mdt-chip"); b.textContent = a[0];
      if (a[0] !== "Copy URL" && (!n.method || !/^https?:/.test(n.url) || ["beacon", "form", "sse"].includes(n.type))) {
        b.disabled = true;
        b.title = "Safari did not expose a reproducible HTTP request.";
      }
      b.addEventListener("click", async () => {
        const incomplete = a[0] !== "Copy URL" && (n.reqHeaders == null ||
          n.reqBody?.truncated || n.reqBody?.kind === "form" || !n.reqBody && !n.bodyKnown || n.reqBody?.kind === "binary");
        const prefix = incomplete ? (a[0] === "Copy as cURL" ? "# " : "// ") +
          "Partial capture. Some headers or payload data may be omitted.\n" : "";
        if (await copyText(prefix + a[1]())) {
          b.textContent = "✓ Copied";
          setTimeout(() => { b.textContent = a[0]; }, 1100);
        }
      });
      bar.appendChild(b);
    });
    const op = el("button", "mdt-chip"); op.textContent = "Open"; op.disabled = !/^https?:/.test(entry.url); op.addEventListener("click", function () { window.open(entry.url, "_blank", "noopener,noreferrer"); }); bar.appendChild(op);
    const cl = el("button", "mdt-chip mdt-net-close"); cl.textContent = "✕"; cl.title = "Close details";
    cl.addEventListener("click", closeNetDetail);
    bar.appendChild(cl);
    if (["script", "css", "doc"].includes(entry.type) && /^https?:/.test(entry.url)) {
      const source = el("button", "mdt-chip");
      source.textContent = "View in Sources";
      source.addEventListener("click", () => openSourceAt(entry.url, 1));
      bar.insertBefore(source, cl);
    }
    netDetBody.appendChild(bar);

    if ((tab === "payload" || tab === "response" || tab === "preview") && ["ws", "sse"].includes(n.type)) {
      const direction = tab === "payload" ? "Outgoing" : "Incoming";
      dsec(direction + " messages");
      if (n.frameCount > n.frames?.length) note("Showing the latest retained messages.");
      const frames = (n.frames || []).filter(frame => frame.direction === direction);
      for (const frame of frames) drow(new Date(frame.at).toLocaleTimeString(),
        frame.text == null ? "Binary or non-text message" + (frame.bytes == null ? "" : " · " + frame.bytes + " bytes") :
          frame.text + (frame.truncated ? " …" : ""));
      if (!frames.length) note("No " + direction.toLowerCase() + " messages captured.");
    } else if (tab === "headers") {
      dsec("General");
      drow("Request URL", n.url);
      drow("Capture source", [n.source, n.timingSource].filter(Boolean).join(" + ") || "Unavailable");
      if (n.serviceWorker) drow("Service worker", "Involved (Resource Timing)");
      if (n.closeCode != null) drow("WebSocket close code", String(n.closeCode));
      if (n.redirected) drow("Redirect", "Followed by the browser");
      if (n.source?.includes("Timing")) note("Timing-only record. Request method, headers, and original bodies were not exposed.");
      if (["ws", "sse", "beacon", "form"].includes(n.type)) note("Page API observation. Handshake or delivery status may be unavailable.");
      drow("Request Method", n.method || "Unavailable");
      if (n.finalUrl && n.finalUrl !== n.url) drow("Final URL", n.finalUrl);
      if (n.protocol) drow("Protocol", n.protocol);
      if (n.observedState) drow("Connection", n.observedState);
      if (n.historical) note("Previous navigation. Only saved request metadata is available.");
      if (n.opaque) note("Safari returned an opaque response. The status, headers and body are unavailable.");
      drow("Status Code", n.error ? "Failed: " + n.error : n.status ? n.status + " " + statusText(n) + (n.fromCache ? " (from cache)" : "") : n.pending ? "pending" : "Unavailable", n.status >= 400 || n.error ? "red" : n.status ? "grn" : "");
      if (n.ip) drow("Remote Address", n.ip);
      drow("Type", n.type + (n.mime ? " · " + n.mime : ""));
      if (n.originUrl && n.originUrl !== n.url) drow("Initiator", n.originUrl);
      if (n.thirdParty) drow("Third party", "yes");
      if (n.classification && n.classification.thirdParty && n.classification.thirdParty.length) drow("Classified as", n.classification.thirdParty.join(", "), "yel");
      dsec("Response Headers", n.resHeaders?.length); n.resHeaders ? hdrs(n.resHeaders) : note("Response headers unavailable to this page.");
      dsec("Request Headers", n.reqHeaders?.length); n.reqHeaders ? hdrs(n.reqHeaders) : note("Request headers unavailable. Safari does not expose wire headers.");
    } else if (tab === "payload") {
      if (n.graphql?.length) {
        dsec("GraphQL operations (inferred from payload)", n.graphql.length);
        for (const operation of n.graphql) drow(operation.type || "Operation", (operation.name || "Name unavailable") +
          (operation.persisted ? " · persisted query" : ""));
      }
      let any = false;
      try {
        const u = new URL(n.url);
        if (u.search) {
          any = true; dsec("Query String Parameters");
          u.searchParams.forEach(function (v, k) { drow(k, v); });
        }
      } catch (x) {}
      if (n.reqBody) {
        any = true;
        if (n.reqBody.kind === "form") {
          dsec("Form Data" + (n.reqBody.truncated ? " (truncated)" : ""));
          Object.keys(n.reqBody.data).forEach(function (k) { [].concat(n.reqBody.data[k]).forEach(function (v) { drow(k, v); }); });
        } else if (n.reqBody.kind === "raw") {
          dsec("Request Payload" + (n.reqBody.truncated ? " (truncated)" : ""));
          showTextBody(n.reqBody.data, hdrVal(n.reqHeaders, "content-type"));
        } else note(n.reqBody.data);
      }
      if (!n.reqBody) note(n.bodyKnown ? "No request body was supplied." : n.requestBodyReason || "No request body was captured.");
    } else if (tab === "response" || tab === "preview") {
      const current = () => ST.netSel === entry && ST.netDetTab === tab && revision === detailRevision;
      function showResponse(response) {
        if (!current()) return;
        if (response.note) note(response.note);
        const body = SET.maskCredentials ? maskText(response.body, response.mime || n.mime) : response.body;
        if (body == null) { note("No readable response body was captured."); return; }
        if (tab === "preview" && INS) {
          try {
            const box = el("div", "mdt-net-preview");
            box.appendChild(INS.render(JSON.parse(body), { expanded: true }));
            netDetBody.appendChild(box);
            return;
          } catch {}
        }
        showTextBody(body, response.mime || n.mime, tab === "response");
        netDetBody.scrollTop = scroll;
      }
      const captured = modules.network.body(n.id) ?? entry._resp;
      if (captured) showResponse(captured);
      else {
        note(n.bodyReason || (n.pending ? "Waiting for the response." : "The original body is unavailable."));
        const image = tab === "preview" && (n.type === "img" || /^image\//i.test(n.mime || ""));
        if (!n.historical && !n.pending && !n.opaque && /^https?:/.test(entry.url) &&
            (n.method === "GET" || !n.method && !["xhr", "fetch", "ws", "sse", "beacon", "form"].includes(n.type))) {
          const load = el("button", "mdt-chip");
          load.textContent = image ? "Load image preview" : "Load resource again";
          let failure;
          load.addEventListener("click", async () => {
            load.disabled = true;
            failure?.remove();
            if (image) {
              const img = el("img", "mdt-net-img");
              img.alt = "Response image preview";
              img.referrerPolicy = "no-referrer";
              if (new URL(entry.url).origin !== location.origin) img.crossOrigin = "anonymous";
              img.addEventListener("load", () => { if (current()) load.remove(); }, { once: true });
              img.addEventListener("error", () => {
                if (!current()) return;
                img.remove();
                failure = note("Safari could not load the image preview.");
                load.disabled = false;
              }, { once: true });
              img.src = entry.url;
              netDetBody.appendChild(img);
              return;
            }
            const result = await refetch(entry, current);
            if (!current()) return;
            if (result.body == null) {
              failure = note(result.note || "Safari did not expose a readable response.");
              load.disabled = false;
              return;
            }
            entry._resp = result;
            load.remove();
            showResponse(result);
          });
          netDetBody.appendChild(load);
        }
      }
    } else if (tab === "timing") {
      dsec("Timing");
      drow("Started at", new Date(n.t0).toLocaleTimeString() + "." + p3(Math.round(n.t0 % 1000)));
      const phases = [];
      if (n.tSend) phases.push(["Queueing / connection", n.t0, n.tSend]);
      if (n.tHeaders && n.tSend) phases.push(["Waiting for server (TTFB)", n.tSend, n.tHeaders]);
      else if (n.observedHeaders) phases.push(["Start to observed response", n.t0, n.observedHeaders]);
      if (n.tEnd && n.tHeaders) phases.push([n.observation ? "Headers to XHR completion" : "Content download", n.tHeaders, n.tEnd]);
      const total = (n.tEnd || n.tHeaders || n.tSend || n.t0) - n.t0 || 1;
      phases.forEach(function (ph) {
        const d = Math.max(0, ph[2] - ph[1]);
        const r = el("div", "mdt-tm-row");
        r.appendChild(sp("mdt-tm-k", ph[0]));
        const track = el("div", "mdt-tm-track");
        const bar2 = el("div", "mdt-tm-bar");
        bar2.style.left = ((ph[1] - n.t0) / total * 100).toFixed(2) + "%";
        bar2.style.width = Math.max(0.8, d / total * 100).toFixed(2) + "%";
        track.appendChild(bar2); r.appendChild(track);
        r.appendChild(sp("mdt-tm-v", d.toFixed(1) + " ms"));
        netDetBody.appendChild(r);
      });
      drow("Total", n.dur != null ? n.dur + " ms" : n.pending ? "Pending" : "Unavailable");
      drow("Transferred", fmtBytes(n.size));
      note("Timings use WebKit’s Resource Timing and page request APIs. Some phases are unavailable.");
    }
    netDetBody.scrollTop = scroll;
  }
  function showTextBody(txt, mime, allowPretty) {
    const box = el("div", "mdt-net-body");
    let shown = txt;
    let type = /json/.test(mime || "") ? "json" : /javascript|ecmascript/.test(mime || "") ? "js" : /css/.test(mime || "") ? "css" : /html|xml|svg/.test(mime || "") ? "html" : "";
    if (!type) { try { JSON.parse(txt); type = "json"; } catch (x) {} }
    if (type === "json") { try { shown = JSON.stringify(JSON.parse(txt), null, 2); } catch (x) {} }
    const big = shown.length > 400000;
    if (big) shown = shown.slice(0, 400000);
    const pre = el("pre", "mdt-net-pre");
    const lines = shown.split("\n");
    lines.slice(0, 5000).forEach(function (line, i) {
      const ln = el("div", "mdt-net-line");
      if (type === "js" || type === "json") highlightJS(ln, line);
      else if (type === "css") highlightCSS(ln, line);
      else if (type === "html") highlightHTML(ln, line);
      else ln.textContent = line;
      if (!line) ln.textContent = "​";
      pre.appendChild(ln);
    });
    box.appendChild(pre);
    if (big || lines.length > 5000) box.appendChild(el("div", "mdt-net-note")).textContent = "Display shortened. Copy to get the full captured preview.";
    const cp = el("button", "mdt-chip"); cp.textContent = "Copy response"; cp.addEventListener("click", async () => { if (await copyText(txt)) cp.textContent = "✓ Copied"; });
    netDetBody.appendChild(cp);
    netDetBody.appendChild(box);
  }
  async function refetch(entry, current) {
    try {
      const response = await modules.network.fetch(entry.url, {
        cache: "force-cache", credentials: mdtCred(entry.url), signal: AbortSignal.timeout?.(12000),
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      if (!response.body) return { body: null, note: "Safari did not expose a readable response." };
      if (!current()) { void response.body.cancel().catch(() => {}); return { body: null }; }
      const result = await modules.network.readBody(response.body);
      if (!result) return { body: null, note: "The resource preview was canceled or timed out." };
      return { ...result, mime: response.headers.get("content-type"),
        note: "Loaded again. This is a new read, not the original response." +
          (result.truncated ? " Body preview truncated at the capture limit." : "") };
    } catch (error) { return { body: null, note: "Could not load the resource: " + error.message }; }
  }

  let importedHar = null;
  function openHarComparison() {
    activeDismiss?.();
    const menu = el("div", "glow-har-compare");
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-label", "Compare network sessions");
    const label = el("label");
    const file = el("input");
    file.type = "file";
    file.accept = ".har,application/json";
    label.append("Choose a local HAR file", file);
    const close = actionRefresh("Close", () => dismiss());
    const summary = el("div");
    menu.append(label, close, summary);
    const bounds = compareHarButton.getBoundingClientRect();
    placeContextMenu(menu, bounds.right - 475, bounds.bottom);
    const dismiss = onOutsideClick(menu, () => menu.remove(), compareHarButton);
    function compare() {
      summary.replaceChildren();
      if (!importedHar) { summary.textContent = "Choose the baseline to compare with the retained live requests."; return; }
      const current = summarizeHar({ log: { entries: ST.net.filter(item => !item.historical).map(item => ({
        request: { method: item.method, url: item.url }, response: { status: item.status }, time: item.dur,
      })) } }, location.origin);
      const describe = ({ rows, omitted }) => {
        const comparable = rows.filter(row => row.duration != null);
        return rows.length + " requests · " + rows.filter(row => row.status >= 400).length +
          " HTTP errors · " + comparable.length + " measured" + (omitted ? " · " + omitted + " omitted" : "");
      };
      summary.append(sp("mdt-dsec", "Imported baseline"), sp("", describe(importedHar)),
        sp("mdt-dsec", "Live capture"), sp("", describe(current)));
      const counts = rows => {
        const result = new Map();
        for (const item of rows) {
          if (!item.route) continue;
          const key = (item.method || "—") + " " + item.route;
          const group = result.get(key) || { count: 0, measured: 0, total: 0 };
          group.count++;
          if (item.duration != null) { group.measured++; group.total += item.duration; }
          result.set(key, group);
        }
        return result;
      };
      const baseline = counts(importedHar.rows), live = counts(current.rows);
      summary.append(sp("mdt-dsec", "Requests by method and path"));
      const keys = [...new Set([...live.keys(), ...baseline.keys()])].sort();
      for (const key of keys.slice(0, 100)) {
        const before = baseline.get(key), after = live.get(key);
        const format = data => !data ? "0" : data.count + (data.measured ? " · " + (data.total / data.measured).toFixed(0) + " ms avg" : " · timing unavailable");
        const row = el("div", "mdt-net-note");
        row.textContent = key + "  |  " + format(before) + " → " + format(after);
        summary.append(row);
      }
      if (keys.length > 100) summary.append(sp("mdt-net-note", "Showing 100 of " + keys.length + " paths."));
    }
    file.addEventListener("change", async () => {
      const selected = file.files[0];
      if (!selected) return;
      try {
        if (selected.size > 5 * 1024 * 1024) throw new Error("Choose a HAR file up to 5 MiB.");
        const parsed = summarizeHar(JSON.parse(await selected.text()), location.origin);
        if (!menu.isConnected || selected !== file.files[0]) return;
        importedHar = parsed;
        compare();
      } catch (error) { if (menu.isConnected) summary.textContent = error.message; }
    });
    menu.insertBefore(actionRefresh("Refresh comparison", compare), summary);
    menu.insertBefore(actionRefresh("Clear baseline", () => { importedHar = null; file.value = ""; compare(); }), summary);
    compare();
  }

  function exportHAR() {
    const entries = ST.net.map(entry => {
      const n = networkDisplay(entry);
      const queryString = [...new URL(n.url).searchParams].map(([name, value]) => ({ name, value }));
      const body = reqBodyText(n);
      const response = modules.network.body(n.id);
      const text = SET.maskCredentials ? maskText(response?.body, response?.mime) : response?.body;
      const wait = n.tHeaders != null && n.tSend != null ? Math.max(0, n.tHeaders - n.tSend) : -1;
      const receive = n.tEnd != null && n.tHeaders != null ? Math.max(0, n.tEnd - n.tHeaders) : -1;
      const timingKnown = wait >= 0 || receive >= 0;
      const httpVersion = /^(?:h2|h3)$/.test(n.protocol || "") ? "HTTP/" + n.protocol.slice(1) : n.protocol || "";
      return {
        startedDateTime: new Date(n.t0).toISOString(), time: n.dur ?? (timingKnown ? Math.max(wait, 0) + Math.max(receive, 0) : -1),
        request: { method: n.method || "", url: n.url, httpVersion, headers: n.reqHeaders || [],
          queryString, cookies: [], headersSize: -1, bodySize: -1,
          postData: n.reqBody?.kind === "form" ? { mimeType: "multipart/form-data", params:
            Object.entries(n.reqBody.data).flatMap(([name, values]) => values.map(value => ({ name, value }))) } :
            n.reqBody?.kind === "raw" ? { mimeType: hdrVal(n.reqHeaders, "content-type"), text: body } : undefined },
        response: { status: n.status ?? 0, statusText: statusText(n), httpVersion, headers: n.resHeaders || [],
          cookies: [], content: { size: n.decodedSize ?? -1, mimeType: n.mime || "", text },
          redirectURL: hdrVal(n.resHeaders, "location"), headersSize: -1, bodySize: n.encodedSize ?? -1 },
        cache: {}, timings: { send: -1, wait, receive },
        _glow: { methodUnavailable: !n.method, statusUnavailable: n.status == null, source: n.source || n.type, timingSource: n.timingSource, transferSize: n.size,
          requestHeadersUnavailable: n.reqHeaders == null, responseHeadersUnavailable: n.resHeaders == null,
          requestBodyState: n.reqBody ? (n.reqBody.truncated ? "truncated" : "captured") : n.bodyKnown ? "empty" : "unavailable",
          responseBodyState: response ? (response.truncated ? "truncated" : "captured") : "unavailable",
          requestBodyReason: n.requestBodyReason, responseBodyReason: n.bodyReason,
          observation: n.observedState, serviceWorker: n.serviceWorker, frames: n.frames },
      };
    });
    dlText("glow-" + location.hostname + ".har", JSON.stringify({
      log: { version: "1.2", creator: { name: "Glow", version: MDT_VERSION }, entries },
    }, null, 2));
  }

  /* resource errors are reported by page-hooks.js */


  /* ═══════════════════════════════════════════════════════════
     ELEMENTS / DOM — lazy virtual rendering
  ═══════════════════════════════════════════════════════════ */

  // Node → DOM row map for selection
  // WeakMap: DOM node → its opening row element
  const domNodeMap = new WeakMap();
  const domRowMap = new WeakMap();
  let domRenderScheduled = false;
  let domRenderIntent;
  const userExpanded = new WeakMap();

  function indentPx(d) { return d * 12 + 4; }

  /* ══ renderDom ══ */
  function renderDom(rootNode, hlNode) {
    domRenderIntent = { rootNode, hlNode };
    if (domRenderScheduled) return;
    domRenderScheduled = true;
    requestAnimationFrame(() => {
      domRenderScheduled = false;
      const intent = domRenderIntent;
      const fragment = document.createDocumentFragment();
      const scroll = domTree.scrollTop;
      buildDomNode(intent.rootNode, 0, intent.hlNode, fragment);
      domTree.replaceChildren(fragment);
      domTree.scrollTop = scroll;
      if (intent.hlNode) requestAnimationFrame(() => {
        const row = domNodeMap.get(intent.hlNode);
        if (!row?.isConnected || row.classList.contains("sel") === false) return;
        const a = row.getBoundingClientRect(), b = domTree.getBoundingClientRect();
        if (a.top < b.top || a.bottom > b.bottom) domTree.scrollTop += a.top - b.top - b.height / 3;
      });
    });
  }

  /* ══ buildDomNode — space between tag and attrs is guaranteed ══ */
  function buildDomNode(node, depth, hlNode, container) {
    /* TEXT */
    if (node.nodeType === Node.TEXT_NODE) {
      var t = node.textContent.trim();
      if (!t) return;
      var tr = el("div","mdt-dtextrow");
      tr.style.paddingLeft = (indentPx(depth) + 14) + "px";
      tr.appendChild(sp("mdt-txt", '"\u200b' + trunc(t, 60) + '"'));
      container.appendChild(tr); return;
    }
    /* COMMENT */
    if (node.nodeType === Node.COMMENT_NODE) {
      var ct = node.textContent.trim(); if (!ct) return;
      var cr = el("div","mdt-dtextrow");
      cr.style.paddingLeft = (indentPx(depth) + 14) + "px";
      cr.appendChild(sp("mdt-cmt", "<!-- " + trunc(ct, 60) + " -->"));
      container.appendChild(cr); return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    var tag = node.tagName.toLowerCase();
    var isVoid = /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag);

    var kids = [];
    for (var ci = 0; ci < node.childNodes.length; ci++) {
      var ch = node.childNodes[ci];
      if (isToolNode(ch)) continue;            /* never show our own UI */
      if (ch.nodeType === Node.ELEMENT_NODE) kids.push(ch);
      else if (ch.nodeType === Node.TEXT_NODE && ch.textContent.trim()) kids.push(ch);
      else if (ch.nodeType === Node.COMMENT_NODE && ch.textContent.trim()) kids.push(ch);
    }
    var hasKids = !isVoid && kids.length > 0;
    var isSel = (node === hlNode);

    /* Opening row */
    var row = el("div", "mdt-drow2" + (isSel ? " sel" : ""));
    row.style.paddingLeft = indentPx(depth) + "px";
    domNodeMap.set(node, row);
    domRowMap.set(row, node);

    /* Arrow toggle — 14px wide placeholder always present */
    var tog = el(hasKids ? "button" : "span", "mdt-dtog");
    if (hasKids) tog.setAttribute("aria-label", "Toggle " + tag + " children");
    tog.textContent = hasKids ? "\u25b6" : " ";
    tog.style.visibility = hasKids ? "visible" : "hidden";
    row.appendChild(tog);

    /* Build the full tag text as ONE text node to guarantee spaces:
       "<tag attr="val" attr2="val2">"
       We build it as a span with child spans for coloring. */
    var lt = sp("mdt-tag", "<");   row.appendChild(lt);
    var tn = sp("mdt-tag", tag);   row.appendChild(tn);

    /* Attributes — order: id, class, rest */
    var attrs = Array.from(node.attributes);
    var idA = null, clA = null, rest = [];
    for (var ai = 0; ai < attrs.length; ai++) {
      if (attrs[ai].name === "id") idA = attrs[ai];
      else if (attrs[ai].name === "class") clA = attrs[ai];
      else rest.push(attrs[ai]);
    }
    var ordered = [];
    if (idA) ordered.push(idA);
    if (clA) ordered.push(clA);
    for (var ri = 0; ri < rest.length; ri++) ordered.push(rest[ri]);

    var maxAttrs = 5;
    for (var oi = 0; oi < Math.min(ordered.length, maxAttrs); oi++) {
      var a = ordered[oi];
      /* Each attribute: [space][name][=]["value"] */
      row.appendChild(sp("mdt-sp", " "));          /* ← explicit space span */
      row.appendChild(sp("mdt-an", a.name));
      row.appendChild(sp("mdt-eq", "="));
      row.appendChild(sp("mdt-av", '"' + trunc(a.value, 40) + '"'));
    }
    if (ordered.length > maxAttrs) {
      row.appendChild(sp("mdt-sp", " "));
      row.appendChild(sp("mdt-txt", "\u2026"));
    }

    if (isVoid) {
      row.appendChild(sp("mdt-tag", ">"));
    } else if (!hasKids) {
      row.appendChild(sp("mdt-tag", "></"));
      row.appendChild(sp("mdt-tag", tag));
      row.appendChild(sp("mdt-tag", ">"));
    } else {
      row.appendChild(sp("mdt-tag", ">"));
    }

    /* ⋮ mini menu button — shown on hover / always on touch */
    var menuBtn = el("button", "mdt-dom-menubtn");
    menuBtn.textContent = "⋮";
    menuBtn.title = "Actions…";
    menuBtn.addEventListener("click", function(e) {
      e.stopPropagation();
      /* Position the menu near the button */
      var r = menuBtn.getBoundingClientRect();
      showDomContextMenu(node, r.left, r.bottom + 2);
    });
    row.appendChild(menuBtn);

    /* Right-click context menu for DOM editing */
    row.addEventListener("contextmenu", function(e) {
      e.preventDefault(); e.stopPropagation();
      showDomContextMenu(node, e.clientX, e.clientY);
    });
    row.addEventListener("click", function(e) { e.stopPropagation(); selectDomNode(node); });
    container.appendChild(row);

    if (!hasKids) return;

    /* Children wrapper — lazy */
    const cw = el("div");
    cw._loaded = false;
    let expand = isSel || isAncestorOf(node, hlNode) || (userExpanded.get(node) ?? depth < 3);
    function populate() {
      if (cw._loaded) return;
      cw._loaded = true;
      const batchSize = 120;
      let next = 0;
      const reveal = hlNode && kids.findIndex(child => child === hlNode || isAncestorOf(child, hlNode));
      // Make a very wide sibling list navigable without building thousands of rows
      // before the first tap. A targeted reveal still renders the selected branch.
      const picked = typeof reveal === "number" && reveal >= batchSize ? reveal : -1;
      let more;
      function appendBatch() {
        more?.remove();
        const fragment = document.createDocumentFragment();
        const count = Math.min(kids.length, next + batchSize);
        for (; next < count; next++) {
          if (next === picked && cw._picked) continue;
          buildDomNode(kids[next], depth + 1, hlNode, fragment);
        }
        if (cw._picked && next <= picked) cw.insertBefore(fragment, cw._picked);
        else cw.append(fragment);
        if (next < kids.length) {
          more = el("button", "mdt-chip mdt-dom-more");
          more.textContent = "Show next " + Math.min(batchSize, kids.length - next) + " of " + (kids.length - next) + " children";
          more.addEventListener("click", appendBatch);
          if (cw._picked && next <= picked) cw.insertBefore(more, cw._picked);
          else cw.append(more);
        }
      }
      appendBatch();
      if (picked !== -1) {
        cw._picked = el("div");
        buildDomNode(kids[picked], depth + 1, hlNode, cw._picked);
        cw.append(cw._picked);
      }
    }

    const closeRow = el("div", "mdt-dclose");
    closeRow.style.paddingLeft = indentPx(depth) + "px";
    const closeSpacer = el("span", "mdt-dtog");
    closeSpacer.style.visibility = "hidden";
    closeRow.append(closeSpacer, sp("mdt-tag", "</"), sp("mdt-tag", tag), sp("mdt-tag", ">"));
    function setExpanded(reveal) {
      if (reveal) populate();
      cw.style.display = closeRow.style.display = reveal ? "" : "none";
      tog.textContent = reveal ? "▼" : "▶";
      tog.setAttribute("aria-expanded", String(reveal));
    }
    setExpanded(expand);
    tog.addEventListener("click", event => {
      event.stopPropagation();
      expand = !expand;
      userExpanded.set(node, expand);
      setExpanded(expand);
    });

    container.appendChild(cw);
    container.appendChild(closeRow);
  }

  function isAncestorOf(anc, node) {
    if (!anc || !node) return false;
    var c = node.parentElement;
    while (c) { if (c === anc) return true; c = c.parentElement; }
    return false;
  }

  /* ══ selectDomNode ══ */
 function selectDomNode(node) {
  if (!node) return;
  domTree.querySelectorAll(".mdt-drow2.sel").forEach(function(r){ r.classList.remove("sel"); });
  ST.domSel = node;
  glowRuntime.context.select("element", node);
  updateSel();
  var row = domNodeMap.get(node);
  if (row) row.classList.add("sel");
  domSide.classList.add("on");
  requestAnimationFrame(() => {
    if (!row?.isConnected || ST.domSel !== node) return;
    const bounds = domTree.getBoundingClientRect();
    const selected = row.getBoundingClientRect();
    if (selected.top < bounds.top) domTree.scrollTop += selected.top - bounds.top;
    else if (selected.bottom > bounds.bottom) domTree.scrollTop += selected.bottom - bounds.bottom;
  });
  updateBreadcrumb(node);
  if (_pluginListeners.has("elementSelected") || Object.keys(pluginState).length) pluginsEmit("elementSelected", node);
  if (activeStyleTab === "computed") {
    showComputedPanel(node);
  } else if (activeStyleTab === "listeners") {
    showListenersPanel(node);
  } else if (activeStyleTab === "diagnostics") {
    renderDomDiagnostics(node);
  } else if (activeStyleTab === "layout") {
    showLayoutPanel(node);
  } else {
    showStylesPanel(node, sfInput.value || "");
  }
}
  /* ══ Breadcrumb ══ */
  function updateBreadcrumb(node) {
    domBreadcrumb.textContent = "";
    var chain = [];
    var c = node;
    while (c && c.nodeType === Node.ELEMENT_NODE) { chain.unshift(c); c = c.parentElement; }
    chain.forEach(function(n, i) {
      if (i > 0) { var s = el("span","mdt-bc-sep"); s.textContent = " \u203a "; domBreadcrumb.appendChild(s); }
      var item = el("span","mdt-bc-item" + (n === node ? " active" : ""));
      item.appendChild(sp("mdt-bc-tag", n.tagName.toLowerCase()));
      if (n.id) item.appendChild(sp("mdt-bc-id", "#" + n.id));
      if (n.className && typeof n.className === "string" && n.className.trim()) {
        n.className.trim().split(/\s+/).slice(0, 3).forEach(function(cls) {
          if (cls) item.appendChild(sp("mdt-bc-cls", "." + cls));
        });
      }
      item.addEventListener("click", function() { selectDomNode(n); });
      domBreadcrumb.appendChild(item);
    });
    domBreadcrumb.scrollLeft = domBreadcrumb.scrollWidth;
  }

  /* ═══════════════════════════════════════════════════════════════
     STYLES SIDEBAR — FULL LIVE EDITING (computed + inline + copy/delete/add)
  ══════════════════════════════════════════════════════════════════ */

  /* Copy to clipboard helper */
  async function copyText(text) {
    function legacyCopy() {
      const previous = SHADOW.activeElement;
      const field = el("textarea");
      field.value = String(text);
      field.readOnly = true;
      field.style.cssText = "position:fixed;opacity:0;inset:0 auto auto 0;pointer-events:none;font-size:16px";
      SHADOW.appendChild(field);
      try {
        field.focus({ preventScroll: true });
        field.setSelectionRange(0, field.value.length);
        return document.execCommand("copy");
      } catch { return false; }
      finally { field.remove(); previous?.focus({ preventScroll: true }); }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(text));
        toast("Copied to clipboard");
        return true;
      }
    } catch { /* A denied clipboard API may still allow selection-based copy. */ }
    if (legacyCopy()) { toast("Copied to clipboard"); return true; }
    toast("Safari blocked copying. Select and copy the text manually.");
    return false;
  }

  /* ── showStylesPanel: inline style + the real matched CSS rules ── */
  function refreshStyles() { if (ST.domSel) showStylesPanel(ST.domSel, sfInput.value || ""); }

  const INHERITED = /^(--.*|color|font|font-.*|line-height|letter-spacing|word-spacing|text-align|text-align-last|text-indent|text-transform|text-shadow|white-space|visibility|cursor|direction|list-style.*|quotes|color-scheme|caret-color|tab-size|word-break|overflow-wrap|hyphens|-webkit-text-fill-color|text-rendering|writing-mode|orphans|widows|border-collapse|border-spacing|empty-cells|caption-side|pointer-events|accent-color)$/;

  function splitTopLevel(str, sepChar) {
    const out = []; let depth = 0, q = null, cur = "";
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (q) { cur += c; if (c === "\\") { cur += str[++i] || ""; continue; } if (c === q) q = null; continue; }
      if (c === "\"" || c === "'") { q = c; cur += c; continue; }
      if (c === "(" || c === "[") depth++;
      else if (c === ")" || c === "]") depth--;
      if (c === sepChar && depth === 0) { out.push(cur); cur = ""; continue; }
      cur += c;
    }
    if (cur.trim()) out.push(cur);
    return out;
  }
  function parseDecls(style) {
    // cssText keeps shorthands (margin: 4px) instead of the expanded longhands
    const decls = [];
    let text = "";
    try { text = style.cssText || ""; } catch (e) {}
    splitTopLevel(text, ";").forEach(function (d) {
      const i = d.indexOf(":"); if (i < 0) return;
      const prop = d.slice(0, i).trim(); let val = d.slice(i + 1).trim();
      if (!prop) return;
      let important = false;
      if (/!\s*important\s*$/i.test(val)) { important = true; val = val.replace(/\s*!\s*important\s*$/i, ""); }
      decls.push({ prop: prop.startsWith("--") ? prop : prop.toLowerCase(), val: val, important: important });
    });
    return decls;
  }
  function specificity(selector) {
    const parts = { ids: 0, classes: 0, types: 0 };
    const tokens = /\\(?:[\da-fA-F]{1,6}\s?|.)|#[\w-]+|\.[\w-]+|\[(?:[^"'\]]|"[^"]*"|'[^']*')*\]|::?[\w-]+|[\w-]+/g;
    let lastIndex = 0;
    let token;
    while ((token = tokens.exec(selector))) {
      const value = token[0];
      const start = token.index;
      const delimited = !start || /[\s>+~]/.test(selector.slice(lastIndex, start));
      lastIndex = tokens.lastIndex;
      if (value.startsWith("#")) parts.ids++;
      else if (/^[.[]/.test(value)) parts.classes++;
      else if (/^::|^:(before|after|first-line|first-letter)$/.test(value)) parts.types++;
      else if (value.startsWith(":")) {
        if (selector[lastIndex] !== "(") { parts.classes++; continue; }
        let level = 1, end = lastIndex + 1, quote = "";
        for (; end < selector.length && level; end++) {
          const char = selector[end];
          if (char === "\\") { end++; continue; }
          if (quote) { if (char === quote) quote = ""; continue; }
          if (char === '"' || char === "'") quote = char;
          else if (char === "(") level++;
          else if (char === ")") level--;
        }
        const inside = selector.slice(lastIndex + 1, end - 1);
        const nth = /^:nth-(?:last-)?child$/i.test(value);
        if (nth || !/^:(is|not|has|matches|where)$/i.test(value)) parts.classes++;
        if (/^:(is|not|has|matches)$/i.test(value) || nth && /\s+of\s+/i.test(inside)) {
          const alternatives = nth ? inside.split(/\s+of\s+/i).slice(1).join(" of ") : inside;
          const weight = Math.max(0, ...splitTopLevel(alternatives, ",").map(specificity));
          parts.ids += Math.floor(weight / 1000000);
          parts.classes += Math.floor(weight / 1000) % 1000;
          parts.types += weight % 1000;
        }
        tokens.lastIndex = lastIndex = end;
      } else if (delimited && /^[a-zA-Z][\w-]*$/.test(value)) parts.types++;
    }
    return parts.ids * 1000000 + parts.classes * 1000 + parts.types;
  }
  function sheetLabel(href, ownerNode) {
    if (href) { const f = href.split(/[?#]/)[0].split("/").pop(); return f || href; }
    if (ownerNode && ownerNode.id === "mobidevtools-inspector-stylesheet") return "inspector-stylesheet";
    return "<style>";
  }
  function collectMatched(node, simulateHover = false) {
    const out = [], blocked = [], simulated = [];
    const imports = new Set();
    let order = 0;
    function walk(rules, href, owner, inMedia, context = "") {
      if (!rules) return;
      for (let i = 0; i < rules.length; i++) {
        const r = rules[i]; order++;
        let type = 0; try { type = r.type; } catch (e) {}
        if (type === 4) { let ok = false; try { ok = window.matchMedia(r.media.mediaText).matches; } catch (e) {} if (ok) walk(r.cssRules, href, owner, r.media.mediaText, context); continue; }
        if (type === 12) { let ok = true; try { ok = CSS.supports(r.conditionText); } catch (e) {} if (ok) walk(r.cssRules, href, owner, inMedia, context); continue; }
        if (type === 3) {
          try {
            const imported = r.styleSheet;
            if (!imported || imports.has(imported) || r.media?.mediaText && !matchMedia(r.media.mediaText).matches ||
                r.supportsText && !CSS.supports(r.supportsText)) continue;
            imports.add(imported);
            walk(imported.cssRules, imported.href || href, imported.ownerNode || owner, inMedia,
              r.layerName != null ? "@layer " + r.layerName : context);
          } catch { if (r.href) blocked.push(r.href); }
          continue;
        }
        if (type === 1) {
          let selText = ""; try { selText = r.selectorText; } catch (e) {}
          if (!selText) continue;
          let best = -1;
          splitTopLevel(selText, ",").forEach(function (p) { p = p.trim(); try { if (node.matches(p)) best = Math.max(best, specificity(p)); } catch (e) {} });
          if (simulateHover && best < 0) {
            // Only a terminal simple :hover can be previewed without changing page state.
            const possible = splitTopLevel(selText, ",").filter(selector => {
              const simple = /^([#.*\w-]*):hover$/.exec(selector.trim());
              try { return simple && node.matches(simple[1] || "*"); } catch { return false; }
            });
            if (possible.length && simulated.length < 40) simulated.push({ selector: possible.join(", "), rule: r });
          }
          if (best >= 0) out.push({ rule: r, selector: selText, spec: best, order: order, href: href, owner: owner, media: inMedia || "", context });
          continue;
        }
        let kids = null; try { kids = r.cssRules; } catch (e) {}
        if (kids && !/^@(?:keyframes|starting-style)/i.test(r.cssText)) {
          const grouping = String(r.cssText).slice(0, String(r.cssText).indexOf("{")).trim();
          walk(kids, href, owner, inMedia, grouping || context);
        }
      }
    }
    const sheets = [];
    try {
      const root = node.getRootNode();
      sheets.push(...(root.styleSheets || []), ...(root.adoptedStyleSheets || []));
    } catch {}
    sheets.forEach(function (sh) {
      try { if (sh.disabled) return; } catch (e) {}
      let ok = true;
      try { if (sh.media && sh.media.mediaText) ok = window.matchMedia(sh.media.mediaText).matches; } catch (e) {}
      if (!ok) return;
      let rules = null;
      try { rules = sh.cssRules; } catch (e) { blocked.push(sh.href || "(stylesheet)"); return; }
      walk(rules, sh.href || "", sh.ownerNode, "");
    });
    out.sort(function (a, b) { return b.spec - a.spec || b.order - a.order; });
    return { rules: out, blocked, simulated, uncertain: blocked.length > 0 || out.some(match => match.context) };
  }
  /* Which declaration wins for each property (to strike-through the losers) */
  function computeWinners(blocks) {
    const win = Object.create(null);
    const order = [];
    blocks.forEach(function (b, bi) { b.decls.forEach(function (d, di) {
      if (!d.disabled) order.push({ b: bi, d: di, decl: d, inline: b.inline });
    }); });
    const rank = function (o) { return o.decl.important ? (o.inline ? 0 : 1) : (o.inline ? 2 : 3); };
    order.slice().sort(function (x, y) { return rank(x) - rank(y) || x.b - y.b; }).forEach(function (o) {
      if (!(o.decl.prop in win)) win[o.decl.prop] = o.b + ":" + o.d;
    });
    return win;
  }
  function uniqueSelector(n) {
    if (n.id) return "#" + CSS.escape(n.id);
    let s = n.localName;
    const cls = (n.getAttribute("class") || "").trim().split(/\s+/).filter(function (c) { return /^[A-Za-z_-][\w-]*$/.test(c); });
    if (cls.length) s += "." + cls.slice(0, 3).join(".");
    return s;
  }
  function addNewRule(node) {
    let st = document.getElementById("mobidevtools-inspector-stylesheet");
    if (!st) { st = document.createElement("style"); st.id = "mobidevtools-inspector-stylesheet"; (document.head || document.documentElement).appendChild(st); }
    try { st.sheet.insertRule(uniqueSelector(node) + " {}", st.sheet.cssRules.length); } catch (e) { logMsg("error", "Could not add rule: " + e.message); }
    refreshStyles();
  }

  const disabledDeclarations = new WeakMap();
  function styleDeclarations(style) {
    const live = parseDecls(style);
    const disabled = disabledDeclarations.get(style);
    if (!disabled) return live;
    for (const item of live) disabled.delete(item.prop);
    return live.concat([...disabled.values()]);
  }

  function showStylesPanel(node, filter) {
    stylesBody.textContent = "";
    if (!node || !node.tagName) return;
    const f = (filter || "").toLowerCase().trim();
    const previewHover = sfHov.classList.contains("on");
    const matched = collectMatched(node, previewHover);
    const blocks = [{ inline: true, decls: styleDeclarations(node.style) }];
    matched.rules.forEach(function (m) { blocks.push({ inline: false, m: m, decls: styleDeclarations(m.rule.style) }); });
    const winners = computeWinners(blocks);
    const visibleDecl = function (d) { return !f || d.prop.indexOf(f) >= 0 || d.val.toLowerCase().indexOf(f) >= 0; };

    blocks.forEach(function (b, bi) {
      const rules = b.decls.map(function (d, di) {
        return { ...d, overridden: !d.disabled && !matched.uncertain && winners[d.prop] !== bi + ":" + di };
      }).filter(visibleDecl);
      if (!b.inline && f && !rules.length && b.m.selector.toLowerCase().indexOf(f) < 0) return;
      if (b.inline) {
        stylesBody.appendChild(buildStyleBlock("element.style", null, rules, node, { editable: true, deletable: true, addable: true, copyable: true, emptyMsg: "" }));
      } else {
        const blk = buildStyleBlock(b.m.selector, b.m.href, rules, b.m.rule, { editable: true, deletable: true, addable: true, copyable: true, emptyMsg: "" });
        const src = sp("mdt-style-src", sheetLabel(b.m.href, b.m.owner) + (b.m.media ? "  @media " + b.m.media : "") + (b.m.context ? "  " + b.m.context : ""));
        src.title = (b.m.href || "inline <style>") + (b.m.media ? "\n@media " + b.m.media : "");
        if (b.m.href) { src.classList.add("link"); src.addEventListener("click", function (e) { e.stopPropagation(); openSourceAt(b.m.href, 0, b.m.selector); }); }
        blk.insertBefore(src, blk.firstChild);
        stylesBody.appendChild(blk);
      }
    });

    if (matched.uncertain) stylesBody.appendChild(sp("mdt-net-note",
      "Some cascade conditions or stylesheets are unavailable. Computed shows the resolved values."));
    /* Inherited from ancestors (only inherited properties) */
    let anc = node.parentElement, depth = 0;
    while (anc && depth < 8) {
      const am = collectMatched(anc);
      const ablocks = [{ inline: true, decls: styleDeclarations(anc.style).filter(function (d) { return INHERITED.test(d.prop); }) }];
      am.rules.forEach(function (m) { ablocks.push({ inline: false, m: m, decls: styleDeclarations(m.rule.style).filter(function (d) { return INHERITED.test(d.prop); }) }); });
      const shown = ablocks.filter(function (b) { return b.decls.some(visibleDecl); });
      if (shown.length) {
        const h = el("div", "mdt-style-inh");
        h.appendChild(tx("Inherited from "));
        const link = sp("mdt-style-inh-sel", uniqueSelector(anc));
        const target = anc;
        link.addEventListener("click", function () { selectDomNode(target); renderDom(document.documentElement, target); });
        h.appendChild(link);
        stylesBody.appendChild(h);
        shown.forEach(function (b) {
        const rules = b.decls.filter(visibleDecl);
          const blk = buildStyleBlock(b.inline ? "style attribute" : b.m.selector, null, rules, b.inline ? anc : b.m.rule, { editable: true, deletable: true, addable: false, copyable: true });
          if (!b.inline) blk.insertBefore(sp("mdt-style-src", sheetLabel(b.m.href, b.m.owner)), blk.firstChild);
          blk.classList.add("inherited");
          stylesBody.appendChild(blk);
        });
      }
      anc = anc.parentElement; depth++;
    }

    if (matched.blocked.length) {
      const n = el("div", "mdt-style-note");
      n.textContent = matched.blocked.length + " stylesheet(s) could not be read (cross-origin without CORS): " + matched.blocked.slice(0, 3).map(function (h) { return sheetLabel(h); }).join(", ");
      stylesBody.appendChild(n);
    }
    if (previewHover) {
      stylesBody.append(sp("mdt-net-note", "Hover preview shows simple matching rules. Browser hover state and computed values remain live."));
      for (const { selector, rule } of matched.simulated) {
        const declarations = parseDecls(rule.style).filter(visibleDecl);
        if (!f || declarations.length) stylesBody.append(buildStyleBlock(selector, null, declarations, rule, { copyable: true }));
      }
      if (!matched.simulated.length) stylesBody.append(sp("mdt-net-note", "No additional simple :hover rules matched."));
    }
    /* id / class / tag editor */
    stylesBody.appendChild(makeInfoBlock(node));
  }
/* ════════════════════════════════════════════════════════
   LAYOUT PANEL — box model + CSS Grid / Flexbox overlays
══════════════════════════════════════════════════════════ */
const gridOv = el("div"); gridOv.id = "mdt-grid-ov"; SHADOW.appendChild(gridOv);
const layoutOverlays = new Set();
function suspendLayoutOverlays() {
  clearInterval(_ovTimer);
  _ovTimer = null;
  gridOv.style.display = "none";
}
function resumeLayoutOverlays() { if (layoutOverlays.size) drawLayoutOverlays(); }
let _ovTimer = null;
function trackList(v) {
  return String(v || "").split(/\s+/).filter(function (t) { return /^-?[\d.]+px$/.test(t); }).map(parseFloat);
}
function drawLayoutOverlays() {
  if (!visible || document.hidden) return;
  gridOv.textContent = "";
  layoutOverlays.forEach(function (n) {
    if (!n.isConnected) { layoutOverlays.delete(n); return; }
    let cs, r;
    try { cs = getComputedStyle(n); r = n.getBoundingClientRect(); } catch (e) { return; }
    const isGrid = /grid/.test(cs.display), isFlex = /flex/.test(cs.display);
    const box = el("div", "mdt-ov-box " + (isGrid ? "grid" : "flex"));
    box.style.left = r.left + "px"; box.style.top = r.top + "px"; box.style.width = r.width + "px"; box.style.height = r.height + "px";
    gridOv.appendChild(box);
    const tag = el("div", "mdt-ov-tag"); tag.textContent = uniqueSelector(n) + (isGrid ? "  grid" : "  flex");
    tag.style.left = r.left + "px"; tag.style.top = Math.max(0, r.top - 16) + "px";
    gridOv.appendChild(tag);
    const bl = parseFloat(cs.borderLeftWidth) || 0, bt = parseFloat(cs.borderTopWidth) || 0;
    const pl = parseFloat(cs.paddingLeft) || 0, pt = parseFloat(cs.paddingTop) || 0;
    const x0 = r.left + bl + pl, y0 = r.top + bt + pt;
    if (isGrid) {
      const cols = trackList(cs.gridTemplateColumns), rows = trackList(cs.gridTemplateRows);
      const cg = parseFloat(cs.columnGap) || 0, rg = parseFloat(cs.rowGap) || 0;
      const gw = cols.reduce(function (a, b) { return a + b; }, 0) + cg * Math.max(0, cols.length - 1);
      const gh = rows.reduce(function (a, b) { return a + b; }, 0) + rg * Math.max(0, rows.length - 1);
      let x = x0;
      cols.forEach(function (w, i) {
        line("v", x, y0, gh, i + 1);
        if (i < cols.length - 1 && cg) gap(x + w, y0, cg, gh);
        x += w + (i < cols.length - 1 ? cg : 0);
      });
      if (cols.length) line("v", x, y0, gh, cols.length + 1);
      let y = y0;
      rows.forEach(function (h, i) {
        line("h", x0, y, gw, i + 1);
        if (i < rows.length - 1 && rg) gap(x0, y + h, gw, rg);
        y += h + (i < rows.length - 1 ? rg : 0);
      });
      if (rows.length) line("h", x0, y, gw, rows.length + 1);
    } else if (isFlex) {
      Array.from(n.children).slice(0, 200).forEach(function (c) {
        let cr; try { cr = c.getBoundingClientRect(); } catch (e) { return; }
        const it = el("div", "mdt-ov-item");
        it.style.left = cr.left + "px"; it.style.top = cr.top + "px"; it.style.width = cr.width + "px"; it.style.height = cr.height + "px";
        gridOv.appendChild(it);
      });
    }
  });
  function line(dir, x, y, len, num) {
    const l = el("div", "mdt-ov-line " + dir);
    if (dir === "v") { l.style.left = x + "px"; l.style.top = y + "px"; l.style.height = len + "px"; }
    else { l.style.left = x + "px"; l.style.top = y + "px"; l.style.width = len + "px"; }
    gridOv.appendChild(l);
    const b = el("div", "mdt-ov-num"); b.textContent = num;
    b.style.left = (dir === "v" ? x - 6 : x - 16) + "px"; b.style.top = (dir === "v" ? y - 14 : y - 6) + "px";
    gridOv.appendChild(b);
  }
  function gap(x, y, w, h) {
    const g = el("div", "mdt-ov-gap");
    g.style.left = x + "px"; g.style.top = y + "px"; g.style.width = w + "px"; g.style.height = h + "px";
    gridOv.appendChild(g);
  }
  gridOv.style.display = layoutOverlays.size ? "block" : "none";
  if (layoutOverlays.size && !_ovTimer) _ovTimer = setInterval(drawLayoutOverlays, 700);
  if (!layoutOverlays.size && _ovTimer) { clearInterval(_ovTimer); _ovTimer = null; }
}
window.addEventListener("scroll", function () { if (layoutOverlays.size) requestAnimationFrame(drawLayoutOverlays); }, { passive: true, capture: true });
window.addEventListener("resize", function () { if (layoutOverlays.size) requestAnimationFrame(drawLayoutOverlays); });
function toggleOverlay(n, on) {
  if (on) layoutOverlays.add(n); else layoutOverlays.delete(n);
  drawLayoutOverlays();
}

function showLayoutPanel(node) {
  stylesBody.textContent = "";
  if (!node || !node.tagName) return;
  let cs = null, rect = null;
  try { cs = getComputedStyle(node); rect = node.getBoundingClientRect(); } catch (e) {}
  if (cs && rect) stylesBody.appendChild(buildBoxModelDiagram(node, cs, rect));
  const disp = cs ? cs.display : "";
  const sec = el("div", "mdt-layout-sec");
  const h = el("div", "mdt-dsec"); h.textContent = /grid/.test(disp) ? "Grid container" : /flex/.test(disp) ? "Flex container" : "Layout"; sec.appendChild(h);
  const props = /grid/.test(disp)
    ? ["display", "grid-template-columns", "grid-template-rows", "grid-auto-flow", "column-gap", "row-gap", "justify-items", "align-items", "justify-content", "align-content"]
    : /flex/.test(disp)
      ? ["display", "flex-direction", "flex-wrap", "justify-content", "align-items", "align-content", "column-gap", "row-gap"]
      : ["display", "position", "box-sizing", "float", "overflow", "z-index"];
  props.forEach(function (p) {
    const r = el("div", "mdt-drow");
    r.appendChild(sp("mdt-dk", p));
    r.appendChild(sp("mdt-dv", cs ? cs.getPropertyValue(p) : ""));
    sec.appendChild(r);
  });
  if (/grid|flex/.test(disp)) {
    const lbl = el("label", "mdt-con-ck");
    const cb = el("input"); cb.type = "checkbox"; cb.checked = layoutOverlays.has(node);
    cb.addEventListener("change", function () { toggleOverlay(node, cb.checked); });
    lbl.appendChild(cb); lbl.appendChild(tx(" Show overlay on the page"));
    sec.appendChild(lbl);
  }
  // parent flex/grid context (flex item / grid item)
  const par = node.parentElement;
  if (par) {
    let pcs = null; try { pcs = getComputedStyle(par); } catch (e) {}
    if (pcs && /flex|grid/.test(pcs.display)) {
      const ih = el("div", "mdt-dsec"); ih.textContent = (/grid/.test(pcs.display) ? "Grid" : "Flex") + " item"; sec.appendChild(ih);
      (/grid/.test(pcs.display) ? ["grid-column", "grid-row", "grid-area", "justify-self", "align-self", "order"] : ["flex", "flex-grow", "flex-shrink", "flex-basis", "align-self", "order"]).forEach(function (p) {
        const r = el("div", "mdt-drow"); r.appendChild(sp("mdt-dk", p)); r.appendChild(sp("mdt-dv", cs.getPropertyValue(p))); sec.appendChild(r);
      });
    }
  }
  stylesBody.appendChild(sec);

  // all grid / flex containers of the page, like Chrome's Layout pane
  const listSec = el("div", "mdt-layout-sec");
  const lh = el("div", "mdt-dsec"); lh.textContent = "Grid & flex containers on this page"; listSec.appendChild(lh);
  const found = { grid: [], flex: [] };
  const all = document.body ? document.body.getElementsByTagName("*") : [];
  for (let i = 0; i < all.length && i < 4000; i++) {
    const n = all[i];
    let d = ""; try { d = getComputedStyle(n).display; } catch (e) { continue; }
    if (/grid/.test(d)) found.grid.push(n); else if (/flex/.test(d)) found.flex.push(n);
  }
  [["grid", "Grid"], ["flex", "Flex"]].forEach(function (k) {
    const list = found[k[0]];
    const sub = el("div", "mdt-layout-sub"); sub.textContent = k[1] + " (" + list.length + ")"; listSec.appendChild(sub);
    list.slice(0, 60).forEach(function (n) {
      const lbl = el("label", "mdt-con-ck mdt-layout-item");
      const cb = el("input"); cb.type = "checkbox"; cb.checked = layoutOverlays.has(n);
      cb.addEventListener("change", function () { toggleOverlay(n, cb.checked); });
      const name = sp("mdt-layout-sel", uniqueSelector(n));
      name.addEventListener("mouseenter", function () { highlightNode(n); });
      name.addEventListener("mouseleave", function () { highlightNode(null); });
      name.addEventListener("click", function (e) { e.preventDefault(); selectDomNode(n); renderDom(document.documentElement, n); });
      lbl.appendChild(cb); lbl.appendChild(name);
      listSec.appendChild(lbl);
    });
    if (list.length > 60) listSec.appendChild(el("div", "mdt-style-note")).textContent = "… " + (list.length - 60) + " more";
  });
  stylesBody.appendChild(listSec);
}

/* ════════════════════════════════════════════════════════
   COMPUTED PANEL — Box model diagram + computed properties
   Mirrors the "Computed" pane of Chrome DevTools
══════════════════════════════════════════════════════════ */
function showComputedPanel(node) {
  computedBody.textContent = "";
  if (!node || !node.tagName) {
    var hint = el("div");
    hint.style.cssText = "padding:20px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
    hint.textContent = "Select an element to see its computed styles";
    computedBody.appendChild(hint);
    return;
  }

  var cs;
var rect;
try {
  cs = window.getComputedStyle(node);
  rect = node.getBoundingClientRect();
} catch (e) {
  cs = null; rect = null;
}
if (!cs || !rect) {
  computedBody.textContent = "";
  var msg = el("div");
  msg.style.cssText = "padding:20px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
  msg.textContent = "Cannot compute styles for this node";
  computedBody.appendChild(msg);
  return;
}

  /* ── BOX MODEL DIAGRAM ── */
  computedBody.appendChild(buildBoxModelDiagram(node, cs, rect));

  /* ── FILTER INPUT ── */
  var filterRow = el("div");
  filterRow.style.cssText = "padding:6px 10px;border-bottom:1px solid var(--bdr);background:var(--bg1);";
  var fInp = el("input");
  fInp.placeholder = "Filter";
  fInp.style.cssText = "width:100%;background:var(--bg2);border:1px solid var(--bdr);border-radius:3px;color:var(--wht);padding:3px 8px;font-size:11px;font-family:var(--ui);outline:none;height:22px;-webkit-appearance:none;";
  filterRow.appendChild(fInp);

  /* Checkbox "Show all" */
  var showAllRow = el("label");
  showAllRow.style.cssText = "display:flex;align-items:center;gap:5px;padding:6px 10px;font-size:11px;font-family:var(--ui);color:var(--wht);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  var showAllCb = el("input"); showAllCb.type = "checkbox";
  showAllCb.style.cssText = "accent-color:var(--acc);width:12px;height:12px;cursor:pointer;";
  showAllRow.appendChild(showAllCb);
  showAllRow.appendChild(tx(" Show all"));
  filterRow.appendChild(showAllRow);

  computedBody.appendChild(filterRow);

  /* ── COMPUTED PROPERTIES LIST ── */
  var propsList = el("div");
  propsList.style.cssText = "padding:4px 0;";
  computedBody.appendChild(propsList);

  function rebuild() {
    propsList.textContent = "";
    var filter = fInp.value.toLowerCase().trim();
    var showAll = showAllCb.checked;

    /* Collect every property, in alphabetical order */
    var allProps = [];
    for (var i = 0; i < cs.length; i++) {
      var name = cs[i];
      var val = cs.getPropertyValue(name);
      if (!val) continue;
      /* "Show all" filter — like Chrome, default/uninteresting values are hidden */
      if (!showAll && isDefaultValue(name, val)) continue;
      if (filter && !name.includes(filter) && !val.toLowerCase().includes(filter)) continue;
      allProps.push({ name: name, val: val });
    }
    allProps.sort(function(a, b) { return a.name.localeCompare(b.name); });

    if (!allProps.length) {
      var none = el("div");
      none.style.cssText = "padding:14px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
      none.textContent = filter ? "No properties match filter" : "Toggle 'Show all' to see all properties";
      propsList.appendChild(none);
      return;
    }

    allProps.forEach(function(p) {
      propsList.appendChild(buildComputedRow(node, p.name, p.val, cs));
    });
  }

  fInp.addEventListener("input", rebuild);
  showAllCb.addEventListener("change", rebuild);
  rebuild();
}
/* ════════════════════════════════════════════════════════
   EVENT LISTENERS PANEL
   addEventListener() registrations come from page-hooks.js (with the
   file:line where they were added); "on*" property handlers (onclick,
   onsubmit, …) are read directly from the nodes.
══════════════════════════════════════════════════════════ */
function showListenersPanel(node) {
  listenersBody.textContent = "";
  if (!node || !node.tagName) {
    var hint = el("div");
    hint.style.cssText = "padding:20px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);";
    hint.textContent = "Select an element to see its listeners";
    listenersBody.appendChild(hint);
    return;
  }

  /* Info header */
  var info = el("div");
  info.style.cssText = "padding:8px 12px;background:rgba(var(--glow-accent-rgb, 86,156,214),.06);border-bottom:1px solid var(--bdr);font-size:10px;font-family:var(--ui);color:var(--dim);line-height:1.5;";
  var tracking = !!(HOOKS && HOOKS.listenerTracking);
  var infoT = el("div"); infoT.style.cssText = "color:var(--wht);font-weight:600;margin-bottom:2px;";
  infoT.textContent = tracking ? "Event listeners (addEventListener + on* handlers)" : "\u2139 Limited inspection";
  info.appendChild(infoT);
  info.appendChild(tx(tracking
    ? (HOOKS.early ? "Listeners of this element, its ancestors, document and window. Tap a location to open it in Sources. Once listeners are recorded registrations and may have already fired."
                   : "Glow lists observed registrations. Reload with Glow open to capture listeners registered earlier in page startup.")
    : "Shows on-property handlers only (page hooks unavailable)."));
  var ancLbl = el("label"); ancLbl.style.cssText = "display:flex;align-items:center;gap:5px;margin-top:5px;color:var(--wht);cursor:pointer;";
  var ancCb = el("input"); ancCb.type = "checkbox"; ancCb.checked = ST.listenersAncestors !== false;
  ancCb.addEventListener("change", function () { ST.listenersAncestors = ancCb.checked; showListenersPanel(node); });
  ancLbl.appendChild(ancCb); ancLbl.appendChild(tx(" Ancestors (incl. document & window)"));
  info.appendChild(ancLbl);
  listenersBody.appendChild(info);

  /* All "on*" event handlers of the node and its ancestors */
  var EVENT_PROPS = [
    "onclick","ondblclick","oncontextmenu","onmousedown","onmouseup","onmousemove","onmouseover","onmouseout","onmouseenter","onmouseleave",
    "onkeydown","onkeyup","onkeypress",
    "onfocus","onblur","onfocusin","onfocusout","onchange","oninput","onsubmit","onreset","onselect",
    "onload","onunload","onerror","onabort","onbeforeunload",
    "ontouchstart","ontouchend","ontouchmove","ontouchcancel",
    "onpointerdown","onpointerup","onpointermove","onpointerover","onpointerout","onpointerenter","onpointerleave","onpointercancel",
    "ondrag","ondragstart","ondragend","ondragenter","ondragover","ondragleave","ondrop",
    "onscroll","onresize","onwheel",
    "onanimationstart","onanimationend","onanimationiteration","ontransitionend",
    "oncopy","oncut","onpaste",
    "onplay","onpause","onended","onvolumechange","onseeked","onseeking","ontimeupdate","onloadeddata"
  ];

  /* Chain: element → ancestors → document → window */
  var chain = [];
  var cur = node;
  while (cur && cur.nodeType === 1) {
    chain.push(cur);
    if (ST.listenersAncestors === false) break;
    cur = cur.parentElement;
    if (chain.length > 40) break;
  }
  if (ST.listenersAncestors !== false) { chain.push(document); chain.push(window); }

  var grouped = Object.create(null);
  function addHit(type, hit) { (grouped[type] = grouped[type] || []).push(hit); }
  /* addEventListener registrations (page-hooks.js) */
  if (tracking) {
    chain.forEach(function (n, depth) {
      var recs = [];
      try { recs = HOOKS.listenersFor(n) || []; } catch (e) {}
      recs.forEach(function (r) {
        addHit(r.type, { node: n, depth: depth, fn: r.listener, kind: "listener", rec: r, capture: r.capture, passive: r.passive, once: r.once, where: r.where });
      });
    });
  }
  /* on* property handlers */
  EVENT_PROPS.forEach(function(prop) {
    chain.forEach(function(n, depth) {
      var f = null;
      try { f = n[prop]; } catch (e) {}
      if (typeof f === "function") addHit(prop.slice(2), { node: n, depth: depth, fn: f, kind: "property", prop: prop });
    });
  });

  var list = el("div");
  list.style.cssText = "padding:4px 0;";

  var keys = Object.keys(grouped).sort();
  if (!keys.length) {
    var none = el("div");
    none.style.cssText = "padding:14px;text-align:center;color:var(--dim);font-size:11px;font-family:var(--ui);font-style:italic;";
    none.textContent = "No visible listener registrations on this element or the selected ancestors";
    list.appendChild(none);
  } else {
    keys.forEach(function(evtName) {
      list.appendChild(buildListenerSection(evtName, grouped[evtName], node));
    });
  }
  listenersBody.appendChild(list);

  /* Section: useful implicit bindings (button type, form action, etc.) */
  if (node.tagName === "FORM" || node.tagName === "BUTTON" || node.tagName === "INPUT" || node.tagName === "A") {
    list.appendChild(buildSemanticBindings(node));
  }
}

function buildListenerSection(evtName, hits, selectedNode) {
  var sec = el("div");
  sec.style.cssText = "border-bottom:1px solid var(--bdr);";

  /* Header espandibile */
  var head = el("div");
  head.style.cssText = "display:flex;align-items:center;gap:6px;padding:5px 10px;cursor:pointer;background:var(--bg1);font-size:11px;font-family:var(--ui);-webkit-tap-highlight-color:transparent;";
  var arr = el("span");
  arr.style.cssText = "color:var(--dim);font-size:9px;width:10px;display:inline-block;text-align:center;transition:transform .15s;transform:rotate(90deg);";
  arr.textContent = "▶";
  head.appendChild(arr);
  var nameSpan = el("span");
  nameSpan.style.cssText = "color:var(--glow-function, #dcdcaa);font-weight:600;flex:1;";
  nameSpan.textContent = evtName;
  head.appendChild(nameSpan);
  var count = el("span");
  count.style.cssText = "color:var(--dim);font-size:10px;";
  count.textContent = hits.length + (hits.length === 1 ? " handler" : " handlers");
  head.appendChild(count);
  sec.appendChild(head);

  /* Body with each handler */
  var body = el("div");
  body.style.cssText = "background:var(--bg);";
  hits.forEach(function(hit) {
    body.appendChild(buildHandlerRow(hit, selectedNode));
  });
  sec.appendChild(body);

  /* Toggle */
  head.addEventListener("click", function() {
    var open = body.style.display !== "none";
    body.style.display = open ? "none" : "";
    arr.style.transform = open ? "rotate(0deg)" : "rotate(90deg)";
  });

  return sec;
}

function buildHandlerRow(hit, selectedNode) {
  var row = el("div");
  row.style.cssText = "padding:5px 10px 5px 26px;border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);";

  /* Line 1: node the handler is attached to + "self" marker */
  var top = el("div");
  top.style.cssText = "display:flex;align-items:baseline;gap:6px;font-family:var(--mono);font-size:10px;margin-bottom:3px;";

  var isEl = hit.node && hit.node.nodeType === 1;
  var label = hit.node === window ? "Window" : hit.node === document ? "#document"
            : "<" + hit.node.tagName.toLowerCase() + (hit.node.id ? "#" + hit.node.id : "") + ">";
  var tagSpan = sp(null, label);
  tagSpan.style.cssText = "color:var(--acc);cursor:pointer;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
  tagSpan.title = isEl ? "Click to select this node" : "";
  if (isEl) tagSpan.addEventListener("click", function() {
    switchTab("elements");
    selectDomNode(hit.node);
  });
  top.appendChild(tagSpan);
  var flags = [];
  if (hit.kind === "property") flags.push(hit.prop);
  else { if (hit.capture) flags.push("capture"); if (hit.passive) flags.push("passive"); if (hit.once) flags.push("once"); }
  if (flags.length) { var fl = sp(null, flags.join(" \u00b7 ")); fl.style.cssText = "color:var(--org);font-size:9px;font-family:var(--ui);"; top.appendChild(fl); }

  if (hit.node === selectedNode) {
    var self = sp(null, "self");
    self.style.cssText = "color:var(--grn);font-size:9px;font-family:var(--ui);background:rgba(78,201,176,.15);padding:1px 5px;border-radius:2px;";
    top.appendChild(self);
  } else {
    var ancestor = sp(null, "ancestor +" + hit.depth);
    ancestor.style.cssText = "color:var(--dim);font-size:9px;font-family:var(--ui);";
    top.appendChild(ancestor);
  }
  row.appendChild(top);

  /* Registration site (addEventListener call) */
  if (hit.where) {
    var loc = srcFromStack(hit.where);
    if (loc) {
      var whereEl = el("div"); whereEl.style.cssText = "font-family:var(--mono);font-size:10px;color:var(--acc);cursor:pointer;margin-bottom:3px;text-decoration:underline dotted;";
      whereEl.textContent = "\u21b3 " + loc.label;
      whereEl.title = loc.url + ":" + loc.line;
      whereEl.addEventListener("click", function () { openSourceAt(loc.url, loc.line); });
      row.appendChild(whereEl);
    }
  }

  /* Line 2: handler source (preview) */
  var fnSrc;
  try {
    var fnObj = hit.fn;
    if (fnObj && typeof fnObj === "object" && typeof fnObj.handleEvent === "function") fnObj = fnObj.handleEvent;
    fnSrc = Function.prototype.toString.call(fnObj);
  }
  catch (e) { fnSrc = "[native function]"; }
  /* Tronca se troppo lungo */
  var preview = fnSrc.length > 200 ? fnSrc.slice(0, 200) + "…" : fnSrc;
  var code = el("pre");
  code.style.cssText = "margin:0;padding:5px 8px;background:var(--bg2);border-radius:3px;font-family:var(--mono);font-size:10px;color:var(--wht);white-space:pre-wrap;word-break:break-word;line-height:1.5;max-height:120px;overflow-y:auto;";
  code.textContent = preview;
  row.appendChild(code);

  /* "Remove" button */
  var actions = el("div");
  actions.style.cssText = "display:flex;gap:6px;margin-top:4px;";
  var rmBtn = el("button");
  rmBtn.style.cssText = "background:transparent;border:1px solid var(--bdr);color:var(--red);border-radius:3px;padding:2px 8px;font-size:10px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  rmBtn.textContent = "Remove";
  rmBtn.addEventListener("click", function() {
    /* Find which on* property it is */
    var EVENT_PROPS = ["onclick","ondblclick","oncontextmenu","onmousedown","onmouseup","onmousemove","onmouseover","onmouseout","onmouseenter","onmouseleave","onkeydown","onkeyup","onkeypress","onfocus","onblur","onchange","oninput","onsubmit","onreset","onload","onerror","ontouchstart","ontouchend","ontouchmove","onpointerdown","onpointerup","onpointermove","onscroll","onwheel","oncopy","oncut","onpaste"];
    if (hit.kind === "listener" && HOOKS && HOOKS.removeListener) HOOKS.removeListener(hit.node, hit.rec);
    else EVENT_PROPS.forEach(function(prop) {
      if (hit.node[prop] === hit.fn) hit.node[prop] = null;
    });
    showListenersPanel(selectedNode);
  });
  actions.appendChild(rmBtn);

  /* "Log to console" button */
  var logBtn = el("button");
  logBtn.style.cssText = "background:transparent;border:1px solid var(--bdr);color:var(--acc);border-radius:3px;padding:2px 8px;font-size:10px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  logBtn.textContent = "Log";
  logBtn.addEventListener("click", function() {
    logMsg("info", "Handler on <" + hit.node.tagName.toLowerCase() + ">:\n" + fnSrc);
  });
  actions.appendChild(logBtn);

  row.appendChild(actions);
  return row;
}

/* Useful semantic bindings: form action, button type, anchor href, etc. */
function buildSemanticBindings(node) {
  var sec = el("div");
  sec.style.cssText = "border-top:1px solid var(--bdr);padding:6px 12px;background:var(--bg1);font-size:10px;font-family:var(--ui);";

  var title = el("div");
  title.style.cssText = "color:var(--dim);text-transform:uppercase;letter-spacing:.06em;font-weight:600;margin-bottom:4px;";
  title.textContent = "Semantic bindings";
  sec.appendChild(title);

  var rows = [];
  if (node.tagName === "FORM") {
    if (node.action) rows.push(["action", node.action]);
    if (node.method) rows.push(["method", node.method]);
  }
  if (node.tagName === "BUTTON" || node.tagName === "INPUT") {
    if (node.type) rows.push(["type", node.type]);
    if (node.form) rows.push(["form", "<form" + (node.form.id ? "#" + node.form.id : "") + ">"]);
  }
  if (node.tagName === "A") {
    if (node.href) rows.push(["href", node.href]);
    if (node.target) rows.push(["target", node.target]);
  }
  if (!rows.length) {
    var n = el("div"); n.style.color = "var(--dim)"; n.style.fontStyle = "italic"; n.textContent = "(no implicit bindings)";
    sec.appendChild(n);
  } else {
    rows.forEach(function(pair) {
      var r = el("div");
      r.style.cssText = "display:flex;gap:8px;padding:1px 0;font-family:var(--mono);";
      var k = sp(null, pair[0]); k.style.cssText = "color:var(--org);min-width:60px;";
      var v = sp(null, pair[1]); v.style.cssText = "color:var(--wht);word-break:break-all;flex:1;";
      r.appendChild(k); r.appendChild(v);
      sec.appendChild(r);
    });
  }
  return sec;
}
/* Whether a value is "default/uninteresting" — hidden unless "Show all" is checked */
function isDefaultValue(name, val) {
  if (val === "" || val === "auto" || val === "none" || val === "normal" ||
      val === "0px" || val === "0" || val === "initial" ||
      val === "rgba(0, 0, 0, 0)" || val === "transparent") return true;
  if (/^-/.test(name) && val === "0px") return true;  /* -webkit-* */
  return false;
}

/* One row of the computed list; expands to show the winning rule */
function buildComputedRow(node, name, val, cs) {
  var row = el("div");
  row.style.cssText = "border-bottom:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.03);";

  /* Row header: ▶ name: value; */
  var head = el("div");
  head.style.cssText = "display:flex;align-items:baseline;padding:2px 8px;font-size:11px;font-family:var(--mono);cursor:pointer;-webkit-tap-highlight-color:transparent;min-height:" + (IS_MOBILE ? "22px" : "17px") + ";";

  var arr = el("span");
  arr.style.cssText = "color:var(--dim);font-size:8px;width:10px;flex-shrink:0;transition:transform .15s;display:inline-block;text-align:center;";
  arr.textContent = "▶";
  head.appendChild(arr);

  /* Color swatch for color properties */
  var isColor = /color$|^background-color$|^fill$|^stroke$/.test(name);
  if (isColor && val && val !== "rgba(0, 0, 0, 0)") {
    var sw = el("span");
    sw.style.cssText = "display:inline-block;width:9px;height:9px;border:1px solid rgba(var(--glow-ink-rgb, 255,255,255),.25);border-radius:1px;margin-right:4px;flex-shrink:0;background:" + val + ";";
    head.appendChild(sw);
  }

  var nameSpan = sp(null, name);
  nameSpan.style.cssText = "color:var(--glow-property, #9cdcfe);flex-shrink:0;";
  head.appendChild(nameSpan);

  head.appendChild(sp(null, ": "));

  var valSpan = sp(null, val);
  valSpan.style.cssText = "color:" + (isColor ? "var(--glow-string, #ce9178)" : "var(--wht)") + ";word-break:break-all;flex:1;";
  head.appendChild(valSpan);

  head.appendChild(sp(null, ";"));

  row.appendChild(head);

  /* Expandable body: CSS cascade trace */
  var body = el("div");
  body.style.cssText = "display:none;padding:2px 0 4px 26px;background:rgba(var(--glow-ink-rgb, 255,255,255),.02);";
  row.appendChild(body);

  var loaded = false;
  head.addEventListener("click", function() {
    var open = body.style.display !== "none";
    if (open) {
      body.style.display = "none";
      arr.style.transform = "rotate(0deg)";
    } else {
      body.style.display = "";
      arr.style.transform = "rotate(90deg)";
      if (!loaded) {
        loaded = true;
        populateCascadeTrace(body, node, name, val);
      }
    }
  });

  return row;
}

/* Where a computed value comes from: the CSS rules that define it */
function populateCascadeTrace(container, node, propName, computedVal) {
  const matched = collectMatched(node);
  const candidates = [{ selector: "element.style", source: "inline", style: node.style, inline: true },
    ...matched.rules.map(match => ({
      selector: match.selector, source: sheetLabel(match.href, match.owner) +
        (match.context ? " " + match.context : ""), style: match.rule.style, inline: false,
    }))].flatMap(item => {
      const value = item.style.getPropertyValue(propName);
      return value ? [{ ...item, value, important: item.style.getPropertyPriority(propName) === "important" }] : [];
    });
  candidates.sort((a, b) => Number(b.important) - Number(a.important) || Number(b.inline) - Number(a.inline));
  if (matched.uncertain) container.appendChild(sp("mdt-net-note", "Some cascade conditions or stylesheets are unavailable."));
  for (const [index, item] of candidates.slice(0, 15).entries()) {
    container.appendChild(buildTraceLine(item.selector, item.source, propName,
      item.value + (item.important ? " !important" : ""), index === 0 && !matched.uncertain));
  }
  if (!candidates.length) container.appendChild(sp("mdt-net-note",
    "No accessible matching declaration. This value can come from inheritance, shorthand, or browser defaults."));
}

function buildTraceLine(selector, source, propName, val, isWinning) {
  var line = el("div");
  line.style.cssText = "display:flex;flex-direction:column;gap:1px;padding:3px 8px;border-left:" + (isWinning ? "2px solid var(--grn)" : "2px solid transparent") + ";margin:1px 0;";

  var top = el("div");
  top.style.cssText = "display:flex;align-items:baseline;gap:6px;font-family:var(--mono);font-size:10px;";
  var sel = sp(null, selector);
  sel.style.cssText = "color:var(--glow-function, #dcdcaa);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
  sel.title = selector;
  top.appendChild(sel);

  var src = sp(null, source ? (source.split("/").pop() || "inline") : "inline");
  src.style.cssText = "color:var(--dim);font-size:9px;font-family:var(--ui);flex-shrink:0;";
  top.appendChild(src);
  line.appendChild(top);

  var rule = el("div");
  rule.style.cssText = "padding-left:8px;font-family:var(--mono);font-size:10px;" + (isWinning ? "" : "opacity:.5;text-decoration:line-through;");
  var pn = sp(null, propName); pn.style.color = "var(--glow-property, #9cdcfe)";
  var pv = sp(null, val); pv.style.color = "var(--wht)";
  rule.appendChild(pn); rule.appendChild(tx(": ")); rule.appendChild(pv); rule.appendChild(tx(";"));
  line.appendChild(rule);

  return line;
}

/* ════════════════════════════════════════════════════════
   BOX MODEL DIAGRAM — riquadri concentrici come Chrome
══════════════════════════════════════════════════════════ */
/* ════════════════════════════════════════════════════════
   BOX MODEL DIAGRAM — versione bulletproof
   Garantisce: nessun "NaN", "undefined" o "null" a schermo.
══════════════════════════════════════════════════════════ */

/* The ONLY function that produces a printable value.
   Accepts anything, always returns a clean string. */
function safeBoxValue(raw) {
  /* parseFloat handles "12px" strings and numbers, and returns NaN for anything else */
  var n = parseFloat(raw);
  /* Not a finite number (NaN, Infinity, -Infinity, null, undefined) → "—" */
  if (typeof n !== "number" || !isFinite(n)) return "—";
  /* Zero → "—" like Chrome */
  if (n === 0) return "—";
  /* Numero valido: arrotonda */
  var r = Math.round(n);
  /* Sanity check finale */
  if (!isFinite(r)) return "—";
  return String(r);
}

/* Content-box width/height, computed defensively */
function safeContentSize(rect, b, p) {
  var rw = (rect && typeof rect.width  === "number" && isFinite(rect.width))  ? rect.width  : 0;
  var rh = (rect && typeof rect.height === "number" && isFinite(rect.height)) ? rect.height : 0;
  var bl = parseFloat(b.l)  || 0;
  var br = parseFloat(b.r)  || 0;
  var bt = parseFloat(b.t)  || 0;
  var bb = parseFloat(b.bb) || 0;
  var pl = parseFloat(p.l)  || 0;
  var pr = parseFloat(p.r)  || 0;
  var pt = parseFloat(p.t)  || 0;
  var pb = parseFloat(p.bb) || 0;
  var w = rw - bl - br - pl - pr;
  var h = rh - bt - bb - pt - pb;
  if (!isFinite(w) || w < 0) w = 0;
  if (!isFinite(h) || h < 0) h = 0;
  return { w: Math.round(w), h: Math.round(h) };
}

function buildBoxModelDiagram(node, cs, rect) {
  var wrap = el("div");
  wrap.style.cssText = "padding:10px 10px 8px;background:var(--bg1);border-bottom:1px solid var(--bdr);";

  var title = el("div");
  title.style.cssText = "font-size:9px;font-weight:600;color:var(--dim);font-family:var(--ui);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px;";
  title.textContent = "Box Model";
  wrap.appendChild(title);

  /* Element not rendered: show a placeholder and stop */
  if (!cs || !rect || (rect.width === 0 && rect.height === 0)) {
    var ph = el("div");
    ph.style.cssText = "padding:14px;text-align:center;color:var(--dim);font-size:10px;font-family:var(--ui);font-style:italic;background:var(--bg2);border-radius:3px;";
    ph.textContent = "Element is not rendered";
    wrap.appendChild(ph);
    return wrap;
  }

  /* The 12 raw values (4 sides × 3 layers) */
  var raw = {
    mt: cs.marginTop,    mr: cs.marginRight,  mb: cs.marginBottom,    ml: cs.marginLeft,
    bt: cs.borderTopWidth, br: cs.borderRightWidth, bb: cs.borderBottomWidth, bl: cs.borderLeftWidth,
    pt: cs.paddingTop,   pr: cs.paddingRight, pb: cs.paddingBottom,   pl: cs.paddingLeft
  };
  /* Calcola content size */
  var size = safeContentSize(
    rect,
    { t: raw.bt, r: raw.br, bb: raw.bb, l: raw.bl },
    { t: raw.pt, r: raw.pr, bb: raw.pb, l: raw.pl }
  );

  /* Diagram container */
  var box = el("div");
  box.style.cssText = "display:flex;justify-content:center;font-family:var(--mono);font-size:10px;line-height:1;";

  /* Costruisci i 3 layer */
  var marginLayer  = makeBoxLayer("margin",  "rgba(247,202,135,.18)", "rgba(247,202,135,.55)", raw.mt, raw.mr, raw.mb, raw.ml);
  var borderLayer  = makeBoxLayer("border",  "rgba(196,196,128,.20)", "rgba(196,196,128,.60)", raw.bt, raw.br, raw.bb, raw.bl);
  var paddingLayer = makeBoxLayer("padding", "rgba(147,196,125,.22)", "rgba(147,196,125,.60)", raw.pt, raw.pr, raw.pb, raw.pl);

  /* Centro: width × height */
  var content = el("div");
  content.style.cssText = "background:rgba(var(--glow-accent-rgb, 86,156,214),.25);border:1px dashed rgba(var(--glow-accent-rgb, 86,156,214),.6);padding:5px 12px;color:var(--wht);font-weight:600;text-align:center;min-width:60px;font-family:var(--mono);font-size:10px;line-height:1.2;";
  /* Final sanity check here too */
  var wText = isFinite(size.w) ? String(size.w) : "0";
  var hText = isFinite(size.h) ? String(size.h) : "0";
  content.textContent = wText + " × " + hText;

  /* Annida */
  paddingLayer.inner.appendChild(content);
  borderLayer.inner.appendChild(paddingLayer.outer);
  marginLayer.inner.appendChild(borderLayer.outer);
  box.appendChild(marginLayer.outer);
  wrap.appendChild(box);

  return wrap;
}

function makeBoxLayer(label, bgColor, borderColor, vT, vR, vB, vL) {
  var outer = el("div");
  outer.style.cssText = "position:relative;background:" + bgColor + ";border:1px solid " + borderColor + ";padding:13px 22px;";

  var lbl = el("div");
  lbl.style.cssText = "position:absolute;top:1px;left:3px;font-size:8px;font-family:var(--ui);font-weight:700;color:" + borderColor + ";text-transform:uppercase;letter-spacing:.04em;pointer-events:none;user-select:none;line-height:1;";
  lbl.textContent = label;
  outer.appendChild(lbl);

  var inner = el("div");
  inner.style.cssText = "position:relative;display:flex;justify-content:center;align-items:center;";
  outer.appendChild(inner);

  function makeValue(rawVal, posCss) {
    var s = el("div");
    s.style.cssText = "position:absolute;font-size:9px;color:var(--wht);font-family:var(--mono);line-height:1;pointer-events:none;" + posCss;
    /* Everything goes through here — output guaranteed clean */
    s.textContent = safeBoxValue(rawVal);
    return s;
  }

  inner.appendChild(makeValue(vT, "top:-10px;left:50%;transform:translateX(-50%);"));
  inner.appendChild(makeValue(vR, "right:-16px;top:50%;transform:translateY(-50%);"));
  inner.appendChild(makeValue(vB, "bottom:-10px;left:50%;transform:translateX(-50%);"));
  inner.appendChild(makeValue(vL, "left:-16px;top:50%;transform:translateY(-50%);"));

  return { outer: outer, inner: inner };
}

function buildLabel(text, color, posCss) {
  var l = el("span");
  l.style.cssText = "position:absolute;font-size:9px;font-family:var(--ui);font-weight:600;color:" + color + ";text-transform:uppercase;letter-spacing:.04em;pointer-events:none;" + posCss;
  l.textContent = text;
  return l;
}

function buildSideValue(val, posCss) {
  var v = el("span");
  v.style.cssText = "position:absolute;font-size:10px;font-family:var(--mono);color:var(--wht);pointer-events:none;" + posCss;
  v.textContent = val === 0 ? "—" : Math.round(val);
  return v;
}
  /* ══════════════════════════════════════════════════════
     buildStyleBlock — the core block builder
  ══════════════════════════════════════════════════════ */
  function buildStyleBlock(selectorText, sourceFile, rules, node, opts) {
    opts = opts || {};
    var wrap = el("div","mdt-style-block");

    /* ── Selector header row ── */
    var selRow = el("div","mdt-style-selector");
    selRow.style.cssText += "display:flex;align-items:baseline;justify-content:space-between;";

    var selLeft = el("span"); selLeft.style.cssText="display:flex;align-items:baseline;gap:0;flex:1;min-width:0;";
    var sname = el("span","mdt-style-selector-name");
    sname.textContent = opts.groupLabel ? "."+opts.groupLabel : selectorText;
    selLeft.appendChild(sname);
    selLeft.appendChild(sp("mdt-style-brace"," {"));
    selRow.appendChild(selLeft);

    /* Copy entire block button */
    var cpBlock = el("button","mdt-style-copy-btn");
    cpBlock.textContent="⎘"; cpBlock.title="Copy all rules";
    cpBlock.addEventListener("click",async function(e){
      e.stopPropagation();
      var txt = (opts.groupLabel||selectorText)+" {\n"+
        rules.filter(r => !r.disabled).map(function(r){return "  "+r.prop+": "+r.val+(r.important ? " !important" : "")+";";}).join("\n")+
        "\n}";
      if (!await copyText(txt)) return;
      cpBlock.textContent="✓"; setTimeout(function(){cpBlock.textContent="⎘";},1200);
    });
    selRow.appendChild(cpBlock);

    /* Add property button (+ icon in selector row) */
    if (opts.addable || opts.isComputed) {
      var addInline = el("button","mdt-style-copy-btn");
      addInline.textContent="+"; addInline.title="Add property";
      addInline.style.color="var(--grn)";
      addInline.addEventListener("click",function(e){
        e.stopPropagation();
        startAddProp(wrap, closeRow, node);
      });
      selRow.appendChild(addInline);
    }

    wrap.appendChild(selRow);

    /* ── Rules ── */
    var rulesWrap = el("div");
    if (!rules.length) {
      var eRow = el("div");
      eRow.style.cssText="padding:0 8px 2px 20px;font-size:11px;color:var(--dim);font-style:italic;font-family:var(--mono);";
      eRow.textContent = opts.emptyMsg || "No properties";
      rulesWrap.appendChild(eRow);
    } else {
      rules.forEach(function(rule) {
        rulesWrap.appendChild(buildRuleRow(rule.prop, rule.val, node, { ...opts, ...rule }));
      });
    }
    wrap.appendChild(rulesWrap);

    /* Add-property row (shown after clicking +) */
    if (opts.addable) {
      var addRow = el("div","mdt-style-addprop");
      addRow.textContent = "+ property";
      addRow.addEventListener("click",function(){ startAddProp(wrap, closeRow, node); });
      wrap.appendChild(addRow);
    }

    var closeRow = el("div","mdt-style-closebrace"); closeRow.textContent="}";
    wrap.appendChild(closeRow);
    return wrap;
  }

  /* ══════════════════════════════════════════════════════
     buildRuleRow — one "property: value;" line
     Features: checkbox, color swatch, edit prop, edit val,
               copy, delete, all touch-friendly
  ══════════════════════════════════════════════════════ */
  function splitImportant(v) {
    var m = /^(.*?)\s*!\s*important\s*$/i.exec(v);
    return m ? { val: m[1], prio: "important" } : { val: v, prio: "" };
  }
  function buildRuleRow(prop, val, node, opts) {
    var row = el("div","mdt-style-rule" + (opts.overridden || opts.disabled ? " overridden" : ""));
    row.style.cssText += "position:relative;";
    if (opts.overridden) row.title = "Overridden by a declaration with higher priority";

    /* ── Checkbox (toggle on/off as inline override) ── */
    var cb = el("input"); cb.type="checkbox"; cb.checked=!opts.disabled; cb.className="mdt-style-cb";
    cb.title = "Toggle property";
    cb.setAttribute("aria-label", "Toggle " + prop);
    cb.addEventListener("change",function() {
      try {
        if (cb.checked) {
          node.style.setProperty(prop, val, opts.important ? "important" : "");
          disabledDeclarations.get(node.style)?.delete(prop);
        } else {
          const disabled = disabledDeclarations.get(node.style) || new Map();
          node.style.removeProperty(prop);
          disabled.set(prop, { prop, val, important: opts.important, disabled: true });
          disabledDeclarations.set(node.style, disabled);
        }
      } catch (error) { toast("Could not change " + prop + ": " + error.message); }
      refreshStyles();
    });
    row.appendChild(cb);

    /* ── Color swatch ── */
    var isColorProp = /^color$|background(-color)?$|border-color|outline-color|fill$|stroke$/.test(prop);
    if (isColorProp && val) {
      var sw = el("span","mdt-cb");
      try { sw.style.background = val; } catch(ex){}
      sw.title = "Color: "+val;
      row.appendChild(sw);
    }

    /* ── Property name (click to edit) ── */
    var propSpan = sp("mdt-style-prop", prop);
    propSpan.title = "Click to edit property name";
    propSpan.style.cursor = "text";
    propSpan.addEventListener("click",function(e){
      e.stopPropagation();
      startEditPropName(propSpan, prop, val, node, row, opts);
    });
    row.appendChild(propSpan);

    row.appendChild(sp("mdt-style-colon",": "));

    /* ── Value (click to edit) ── */
    var valSpan = sp("mdt-style-val", val);
    if (isColorProp) valSpan.classList.add("color-val");
    valSpan.title = "Click to edit value  |  ↑↓ nudge numbers  |  Shift for ×10";
    valSpan.style.cursor = "text";
    valSpan.addEventListener("click",function(e){
      e.stopPropagation();
      startEditPropVal(valSpan, prop, val, node, row, opts);
    });
    row.appendChild(valSpan);

    if (opts.important) row.appendChild(sp("mdt-style-imp"," !important"));
    var semiSpan = sp("mdt-style-semi",";"); row.appendChild(semiSpan);

    /* ── Action buttons (appear on hover, always visible on mobile) ── */
    var actions = el("div","mdt-style-actions");

    /* Copy button */
    var cpBtn = el("button","mdt-style-action-btn"); cpBtn.textContent="⎘"; cpBtn.title="Copy rule";
    cpBtn.addEventListener("click",async function(e){
      e.stopPropagation();
      if (!await copyText(prop+": "+val+(opts.important ? " !important" : "")+";")) return;
      cpBtn.textContent="✓"; setTimeout(function(){cpBtn.textContent="⎘";},1000);
    });
    actions.appendChild(cpBtn);

    /* Delete button */
    if (opts.deletable !== false) {
      var delBtn = el("button","mdt-style-action-btn"); delBtn.textContent="✕"; delBtn.title="Delete property";
      delBtn.style.color="var(--red)";
      delBtn.addEventListener("click",function(e){
        e.stopPropagation();
        try {
          node.style.removeProperty(prop);
          disabledDeclarations.get(node.style)?.delete(prop);
        } catch (error) { toast("Could not remove " + prop + ": " + error.message); return; }
        row.style.opacity="0"; row.style.transition="opacity .15s";
        setTimeout(function(){
          row.remove();
          refreshStyles();
        }, 150);
      });
      actions.appendChild(delBtn);
    }

    row.appendChild(actions);
    return row;
  }

  /* ── Edit property VALUE inline ── */
  function startEditPropVal(span, prop, oldVal, node, row, opts) {
    if (row.querySelector(".mdt-style-editinput")) return; // already editing
    var inp = el("input"); inp.className="mdt-style-editinput";
    inp.value = oldVal;
    inp.style.width = Math.max(60, Math.min(180, oldVal.length * 7)) + "px";
    span.style.display="none";
    row.insertBefore(inp, span.nextSibling);
    inp.focus(); inp.select();
    const original = node.style.getPropertyValue(prop);
    const priority = node.style.getPropertyPriority(prop);

    function commit() {
      if (!inp.isConnected) return;
      var nv = inp.value.trim();
      if (nv && nv !== oldVal) {
        var pv = splitImportant(nv);
        if (!writeCssDeclaration(node.style, prop, pv.val, pv.prio || (opts.important ? "important" : ""))) {
          node.style.setProperty(prop, original, priority);
        }
      }
      inp.remove(); span.style.display="";
      refreshStyles();
    }
    inp.addEventListener("blur", function(e) {
      /* Avoid commit when clicking delete/copy buttons */
      setTimeout(commit, 80);
    });
    inp.addEventListener("keydown",function(e){
      if (e.key==="Enter") { e.preventDefault(); inp.blur(); }
      if (e.key==="Escape") { inp.remove(); node.style.setProperty(prop, original, priority); span.style.display=""; return; }
      /* ↑↓ nudge numeric values */
      if (e.key==="ArrowUp"||e.key==="ArrowDown") {
        var m = inp.value.match(/^(-?\d+(?:\.\d+)?)(px|em|rem|%|vh|vw|pt|deg|ms|s)?(.*)$/);
        if (m) {
          var delta = e.shiftKey ? 10 : (e.altKey ? 0.1 : 1);
          var n = parseFloat(m[1]) + (e.key==="ArrowUp" ? delta : -delta);
          inp.value = parseFloat(n.toFixed(3)) + (m[2]||"") + (m[3]||"");
          e.preventDefault();
          /* Live preview while nudging */
          if (!opts.disabled) node.style.setProperty(prop, inp.value, priority);
        }
      }
    });
  }

  /* ── Edit property NAME inline ── */
  function startEditPropName(span, oldProp, val, node, row, opts) {
    if (row.querySelector(".mdt-style-editinput")) return;
    var inp = el("input"); inp.className="mdt-style-editinput";
    inp.value = oldProp;
    inp.style.width = Math.max(80, oldProp.length * 7) + "px";
    span.style.display="none";
    row.insertBefore(inp, span.nextSibling);
    inp.focus(); inp.select();

    function commit() {
      if (!inp.isConnected) return;
      var np = inp.value.trim();
      if (!np.startsWith("--")) np = np.toLowerCase();
      if (np && np !== oldProp) {
        if (writeCssDeclaration(node.style, np, val, opts.important ? "important" : "")) {
          node.style.removeProperty(oldProp);
          disabledDeclarations.get(node.style)?.delete(oldProp);
        }
      }
      inp.remove(); span.style.display="";
      refreshStyles();
    }
    inp.addEventListener("blur", function(){ setTimeout(commit, 80); });
    inp.addEventListener("keydown",function(e){
      if (e.key==="Enter") { e.preventDefault(); inp.blur(); }
      if (e.key==="Escape") { inp.remove(); span.style.display=""; }
      if (e.key==="Tab") { e.preventDefault(); inp.blur(); }
    });
  }
  function writeCssDeclaration(style, name, value, priority) {
    try {
      if (!CSS.supports(name, value)) throw new Error("Invalid CSS declaration");
      style.setProperty(name, value, priority);
      disabledDeclarations.get(style)?.delete(name);
      return true;
    } catch (error) {
      toast(error.message + ": " + name);
      return false;
    }
  }

  /* ── Add new property (inline row) ── */
  function startAddProp(blockEl, beforeEl, node) {
    /* Don't add duplicate add-rows */
    if (blockEl.querySelector(".mdt-style-addrow-active")) return;
    var newRow = el("div","mdt-style-rule mdt-style-addrow-active");
    var sp2 = el("span"); sp2.style.cssText="width:14px;flex-shrink:0;display:inline-block;"; newRow.appendChild(sp2);
    var propInp = el("input"); propInp.className="mdt-style-editinput";
    propInp.placeholder="property"; propInp.style.width="90px"; propInp.autocomplete="off";
    var colon = sp("mdt-style-colon",": ");
    var valInp = el("input"); valInp.className="mdt-style-editinput";
    valInp.placeholder="value"; valInp.style.width="80px"; valInp.autocomplete="off";
    var semi = sp("mdt-style-semi",";");
    newRow.appendChild(propInp); newRow.appendChild(colon);
    newRow.appendChild(valInp); newRow.appendChild(semi);
    blockEl.insertBefore(newRow, beforeEl);
    propInp.focus();

    function commit() {
      if (!newRow.isConnected) return;
      var p = propInp.value.trim(), v = valInp.value.trim();
      if (!p.startsWith("--")) p = p.toLowerCase();
      if (p && v) { var pv = splitImportant(v); if (!writeCssDeclaration(node.style, p, pv.val, pv.prio)) return; }
      refreshStyles();
    }
    function cancel() { newRow.remove(); }
    propInp.addEventListener("keydown",function(e){
      if (e.key==="Tab"||e.key==="Enter") { e.preventDefault(); valInp.focus(); }
      if (e.key==="Escape") cancel();
    });
    valInp.addEventListener("keydown",function(e){
      if (e.key==="Enter") { e.preventDefault(); commit(); }
      if (e.key==="Escape") cancel();
    });
    valInp.addEventListener("blur",function(){ setTimeout(function(){
      if (!propInp.value.trim() && !valInp.value.trim()) cancel();
      else if (propInp.value.trim() && valInp.value.trim()) commit();
    }, 150); });
  }

  /* ── Info block: element id / class / tag editor ── */
  function makeInfoBlock(node) {
    var wrap = el("div","mdt-style-block");
    var hdr = el("div","mdt-style-selector");
    hdr.style.cssText += "display:flex;align-items:baseline;justify-content:space-between;";
    var hLeft = el("span");
    hLeft.appendChild(sp("mdt-style-selector-name","Element"));
    hLeft.appendChild(sp("mdt-style-brace"," {"));
    hdr.appendChild(hLeft);
    /* Copy element info button */
    var cpEl = el("button","mdt-style-copy-btn"); cpEl.textContent="⎘"; cpEl.title="Copy element selector";
    cpEl.addEventListener("click",function(){
      var sel = node.tagName.toLowerCase();
      if (node.id) sel += "#"+node.id;
      if (node.className && typeof node.className==="string") sel += "."+node.className.trim().split(/\s+/).join(".");
      copyText(sel);
      cpEl.textContent="✓"; setTimeout(function(){cpEl.textContent="⎘";},1200);
    });
    hdr.appendChild(cpEl);
    wrap.appendChild(hdr);

    function makeEditRow(label, getter, setter, readOnly) {
      var row = el("div","mdt-style-rule");
      var sp0 = el("span"); sp0.style.cssText="width:14px;flex-shrink:0;display:inline-block;"; row.appendChild(sp0);
      row.appendChild(sp("mdt-style-prop",label));
      row.appendChild(sp("mdt-style-colon",": "));
      var valSpan = sp("mdt-style-val", getter()||"(none)");
      if (!readOnly) {
        valSpan.style.cursor="text"; valSpan.title="Click to edit";
        valSpan.addEventListener("click",function(e){
          e.stopPropagation();
          var inp = el("input"); inp.className="mdt-style-editinput";
          inp.value=getter()||""; inp.style.width="130px";
          valSpan.style.display="none"; row.insertBefore(inp,valSpan.nextSibling);
          inp.focus(); inp.select();
          function commit(){
            var nv=inp.value.trim(); setter(nv);
            valSpan.textContent=getter()||(nv?"":"(none)");
            inp.remove(); valSpan.style.display="";
            updateBreadcrumb(node);
          }
          inp.addEventListener("blur",function(){setTimeout(commit,80);});
          inp.addEventListener("keydown",function(e){
            if(e.key==="Enter"){e.preventDefault();inp.blur();}
            if(e.key==="Escape"){inp.remove();valSpan.style.display="";}
          });
        });
      }
      row.appendChild(valSpan);
      row.appendChild(sp("mdt-style-semi",";"));
      /* Copy button */
      var actions = el("div","mdt-style-actions");
      var cpRow = el("button","mdt-style-action-btn"); cpRow.textContent="⎘"; cpRow.title="Copy";
      cpRow.addEventListener("click", async function(e) { e.stopPropagation(); if (await copyText(label+": "+getter())) { cpRow.textContent="✓"; setTimeout(() => { cpRow.textContent="⎘"; },1000); } });
      actions.appendChild(cpRow);
      row.appendChild(actions);
      return row;
    }

    wrap.appendChild(makeEditRow("id", function(){return node.id;}, function(v){node.id=v;}));
    const classes = makeEditRow("class", () => node.getAttribute("class"), value => node.setAttribute("class", value));
    classes.dataset.glowClassEditor = "";
    wrap.append(classes);
    wrap.appendChild(makeEditRow("tag", function(){return node.tagName?node.tagName.toLowerCase():"";}, null, true));
    wrap.appendChild(makeEditRow("children", function(){return String(node.childElementCount||0);}, null, true));
    wrap.appendChild(sp("mdt-style-closebrace","}"));
    return wrap;
  }

  function showNodeProps(node) { selectDomNode(node); }

  /* ═══════════════════════════════════════════════════════════
     DOM CONTEXT MENU + HTML EDITOR
  ═══════════════════════════════════════════════════════════ */
  var domCtxMenu = null;

  function removeDomContextMenu() {
    if (domCtxMenu) { domCtxMenu.remove(); domCtxMenu = null; }
  }

  function showDomContextMenu(node, x, y) {
    activeDismiss?.();
    removeDomContextMenu();
    var menu = el("div");
    menu.style.cssText = "position:fixed;z-index:2147483647;background:var(--bg2);border:1px solid var(--bdr);border-radius:5px;box-shadow:0 6px 24px rgba(0,0,0,.8);font-size:12px;font-family:var(--ui);min-width:210px;overflow:hidden;padding:4px 0;";
    domCtxMenu = menu;

    function mkSep() {
      var s = el("div"); s.style.cssText = "height:1px;background:var(--bdr);margin:3px 0;"; return s;
    }
    function mkItem(icon, label, action, danger) {
      var item = el("div");
      item.style.cssText = "display:flex;align-items:center;gap:8px;padding:7px 14px;cursor:pointer;color:"+(danger?"var(--red)":"var(--wht)")+";transition:background .08s;-webkit-tap-highlight-color:transparent;";
      var ic = el("span"); ic.textContent = icon; ic.style.cssText = "font-size:13px;width:18px;text-align:center;flex-shrink:0;";
      var lb = el("span"); lb.textContent = label; lb.style.flex = "1";
      item.appendChild(ic); item.appendChild(lb);
      item.addEventListener("mouseenter", function(){ item.style.background="var(--bg3)"; });
      item.addEventListener("mouseleave", function(){ item.style.background=""; });
      item.addEventListener("click", function(e){
        e.stopPropagation(); removeDomContextMenu();
        try { action(); } catch (error) { toast("Could not apply " + label.toLowerCase() + ": " + error.message); }
      });
      return item;
    }

    /* Header: tag info */
    var hdr = el("div");
    hdr.style.cssText = "padding:5px 14px;color:var(--dim);font-size:10px;font-family:var(--mono);border-bottom:1px solid var(--bdr);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
    var tagName = node.tagName ? node.tagName.toLowerCase() : "node";
    var tagId   = node.id ? "#"+node.id : "";
    var tagCls  = node.className && typeof node.className === "string" && node.className.trim() ? "."+node.className.trim().split(/\s+/).slice(0,2).join(".") : "";
    hdr.textContent = "<" + tagName + tagId + tagCls + ">";
    menu.appendChild(hdr);

    /* ── Edit ── */
    menu.appendChild(mkItem("✏️", "Edit as HTML", function() { showHtmlEditor(node); }));
    menu.appendChild(mkItem("📋", "Copy outerHTML", function() {
      void copyText(node.outerHTML);
    }));
    menu.appendChild(mkItem("⎘",  "Copy selector", function() {
      void copyText(uniqueSelector(node));
    }));

    menu.appendChild(mkSep());

    /* ── Add/Insert ── */
    menu.appendChild(mkItem("➕", "Add child element", function() {
      var tag = prompt("Tag name:", "div"); if (!tag) return;
      var newEl = document.createElement(tag.trim());
      newEl.textContent = " ";
      node.appendChild(newEl);
      renderDom(document.documentElement, newEl);
      selectDomNode(newEl);
    }));
    menu.appendChild(mkItem("⬆️", "Insert element before", function() {
      var tag = prompt("Tag name:", "div"); if (!tag || !node.parentNode) return;
      var newEl = document.createElement(tag.trim());
      newEl.textContent = " ";
      node.parentNode.insertBefore(newEl, node);
      renderDom(document.documentElement, newEl);
      selectDomNode(newEl);
    }));
    menu.appendChild(mkItem("⬇️", "Insert element after", function() {
      var tag = prompt("Tag name:", "div"); if (!tag || !node.parentNode) return;
      var newEl = document.createElement(tag.trim());
      newEl.textContent = " ";
      node.parentNode.insertBefore(newEl, node.nextSibling);
      renderDom(document.documentElement, newEl);
      selectDomNode(newEl);
    }));

    menu.appendChild(mkSep());

    /* ── Attribute / Class ── */
    menu.appendChild(mkItem("🏷️", "Edit attribute…", function() {
      var attrName = prompt("Attribute name:"); if (!attrName) return;
      var cur = node.getAttribute(attrName) || "";
      var attrVal = prompt("Value for ["+attrName+"]:", cur);
      if (attrVal === null) return;
      if (attrVal === "") node.removeAttribute(attrName);
      else node.setAttribute(attrName, attrVal);
      renderDom(document.documentElement, node);
      selectDomNode(node);
    }));
    menu.appendChild(mkItem("🎨", "Toggle class…", function() {
      var cls = prompt("Class name to toggle:"); if (!cls) return;
      node.classList.toggle(cls.trim());
      updateBreadcrumb(node);
      refreshStyles();
      renderDom(document.documentElement, node);
      selectDomNode(node);
    }));
    menu.appendChild(mkItem("👁", "Toggle visibility", function() {
      node.style.visibility = node.style.visibility === "hidden" ? "" : "hidden";
      refreshStyles();
    }));

    menu.appendChild(mkSep());

    /* ── Delete ── */
    menu.appendChild(mkItem("🗑", "Delete element", function() {
      if (!confirm("Delete <"+tagName+"> from page?")) return;
      var parent = node.parentNode;
      if (parent) {
        parent.removeChild(node);
        ST.domSel = null;
        domSide.classList.remove("on");
        renderDom(document.documentElement);
        logMsg("warn", "Deleted <"+tagName+">");
      }
    }, true));

    placeContextMenu(menu, x, y);
    onOutsideClick(menu, removeDomContextMenu);
  }

  /* ── Full HTML editor overlay ── */
  let htmlEditorOverlay;
  function showHtmlEditor(node) {
    htmlEditorOverlay?.remove();
    var overlay = el("div");
    htmlEditorOverlay = overlay;
    overlay.className = "mdt-html-editor";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Edit element HTML");
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100dvh;z-index:2147483647;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:8px;box-sizing:border-box;";
    var box = el("div");
    box.style.cssText = "background:var(--bg1);border:1px solid var(--bdr);border-radius:6px;width:100%;max-width:600px;display:flex;flex-direction:column;height:min(80dvh, 100%);box-shadow:0 8px 40px rgba(0,0,0,.9);overflow:hidden;";
    /* Header */
    var hdr = el("div"); hdr.style.cssText="display:flex;align-items:center;padding:10px 14px;border-bottom:1px solid var(--bdr);gap:8px;background:var(--bg2);flex-shrink:0;";
    var htitle = el("span"); htitle.style.cssText="font-size:12px;font-family:var(--ui);color:var(--wht);font-weight:600;flex:1;"; htitle.textContent="Edit as HTML — <"+(node.tagName||"").toLowerCase()+">";
    var hint = el("span"); hint.style.cssText="font-size:11px;color:var(--dim);font-family:var(--ui);"; hint.textContent="Ctrl+Enter to apply";
    hdr.appendChild(htitle); hdr.appendChild(hint); box.appendChild(hdr);
    /* Textarea */
    var ta = el("textarea");
    ta.style.cssText="flex:1;background:var(--bg);border:none;color:var(--wht);font-size:"+(IS_MOBILE ? "16px" : "12px")+";font-family:var(--mono);padding:8px 12px;outline:none;resize:none;min-height:0;overflow-y:auto;-webkit-appearance:none;tab-size:2;line-height:1.5;";
    ta.value = node.outerHTML; ta.spellcheck=false; ta.autocorrect="off"; ta.autocapitalize="off";
    box.appendChild(ta);
    /* Footer */
    var footer = el("div"); footer.style.cssText="display:flex;gap:8px;padding:10px 14px;border-top:1px solid var(--bdr);background:var(--bg2);flex-shrink:0;";
    var applyBtn = el("button"); applyBtn.style.cssText="background:var(--acc);border:none;color:var(--glow-on-fill, #1e1e1e);border-radius:4px;padding:7px 18px;font-size:12px;font-weight:700;font-family:var(--ui);cursor:pointer;";
    applyBtn.textContent="Apply";
    var cancelBtn = el("button"); cancelBtn.style.cssText="background:var(--bg3);border:1px solid var(--bdr);color:var(--wht);border-radius:4px;padding:7px 14px;font-size:12px;font-family:var(--ui);cursor:pointer;";
    cancelBtn.textContent="Cancel";
    var statusEl = el("span"); statusEl.style.cssText="font-size:11px;font-family:var(--ui);color:var(--dim);flex:1;align-self:center;";
    footer.appendChild(applyBtn); footer.appendChild(cancelBtn); footer.appendChild(statusEl);
    box.appendChild(footer); overlay.appendChild(box);
    SHADOW.appendChild(overlay);
    syncPanelViewport();
    if (!IS_MOBILE) ta.focus({ preventScroll: true });

    function doApply() {
      try {
        /* The user's own edited markup, parsed in an inert document */
        var parser = new DOMParser();
        var doc2 = parser.parseFromString(ta.value, "text/html");
        var newNode = doc2.body.firstChild;
        if (!newNode) { statusEl.textContent="Invalid HTML"; statusEl.style.color="var(--red)"; return; }
        if (node.parentNode) {
          node.parentNode.replaceChild(newNode, node);
          overlay.remove();
          renderDom(document.documentElement, newNode);
          selectDomNode(newNode);
          logMsg("info","HTML edited: <"+newNode.tagName.toLowerCase()+">");
        }
      } catch(ex) {
        statusEl.textContent="Error: "+ex.message; statusEl.style.color="var(--red)";
      }
    }
    applyBtn.addEventListener("click", doApply);
    cancelBtn.addEventListener("click", function(){ overlay.remove(); });
    ta.addEventListener("keydown", function(e) {
      if (e.key==="Escape") { overlay.remove(); }
      if (e.key==="Enter" && (e.ctrlKey||e.metaKey)) { e.preventDefault(); doApply(); }
    });
    overlay.addEventListener("click", function(e){ if(e.target===overlay) overlay.remove(); });
  }

  onLongPress(domTree, event => event.target.closest("button, .mdt-dtog") ? null : event.target.closest(".mdt-drow2"),
    (row, x, y) => {
      const node = domRowMap.get(row);
      if (node?.isConnected) showDomContextMenu(node, x, y);
    });

  /* ═══════════════════════════════════════════════════════════
     INSPECT PICK
  ═══════════════════════════════════════════════════════════ */
  let inspecting = false;
  function startInspect() {
    if (inspecting) { stopInspect(); if (_pickCb) { const cb = _pickCb; _pickCb = null; cb(null); } return; }
    inspecting = true;
    pickBarTxt.textContent = IS_MOBILE ? "Tap an element to inspect it" : "Click an element to inspect it \u00b7 Esc to cancel";
    root.classList.add("mdt-picking");
    if (visible) applyBodyPadding();
    updateSel();
    iov.classList.add("on");
    pickBtn.classList.add("on");
    pickBtn.style.color = "var(--acc)";
    pickCursor.classList.add("on");
    logMsg("info", "Click any element to inspect it. Esc to cancel.");
  }
  function stopInspect() {
    inspecting = false;
    if (root.classList.contains("mdt-picking")) { root.classList.remove("mdt-picking"); if (visible) applyBodyPadding(); }
    iov.classList.remove("on");
    ihl.style.display = "none";
    itip.style.display = "none";
    pickBtn.classList.remove("on");
    pickBtn.style.color = "";
    pickCursor.classList.remove("on");
  }
  function getTarget(x, y) {
  iov.style.pointerEvents = "none";
  /* Temporarily disable the panel while picking */
  var prevPE = root.style.pointerEvents;
  root.style.pointerEvents = "none";
  var t = document.elementFromPoint(x, y);
  iov.style.pointerEvents = "";
  root.style.pointerEvents = prevPE;
  /* Our UI lives in a shadow root: from the document it is just HOST */
  if (!t || isToolNode(t)) return null;
  return t;
}
  /* Highlight any page node (used by the inspector, React/Vue tabs, plugins) */
  function highlightNode(n) {
    let x = null;
    try { x = n ? (n) : null; } catch (e) {}
    if (x && x.nodeType === 3) x = x.parentElement;
    if (!x || x.nodeType !== 1 || !x.isConnected) { if (!inspecting) { ihl.style.display = "none"; itip.style.display = "none"; } return; }
    hlTarget(x);
  }
  function hlTarget(t, mx, my) {
    if (!t||t===iov||t===root||t===pickCursor) return;
    if (mx !== undefined) {
      pickCursor.style.left = (mx-10)+"px";
      pickCursor.style.top  = (my-10)+"px";
    }
    var r = t.getBoundingClientRect();
    ihl.style.cssText = "position:fixed;left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;z-index:2147483644;border:2px solid var(--acc);background:rgba(var(--glow-accent-rgb, 86,156,214),.1);display:block;pointer-events:none;border-radius:1px;";
    itip.textContent = "";
    itip.appendChild(sp("mdt-tag", t.tagName.toLowerCase()));
    if (t.id) { itip.appendChild(sp(null,"#"+t.id)); }
    if (t.className && typeof t.className==="string" && t.className.trim()) {
      t.className.trim().split(" ").slice(0,3).forEach(function(c){ if(c) itip.appendChild(sp("mdt-bc-cls","."+c)); });
    }
    var sz=el("div"); sz.style.cssText="font-size:10px;color:var(--dim);margin-top:2px;";
    sz.textContent=Math.round(r.width)+"x"+Math.round(r.height)+"px";
    itip.appendChild(sz);
    var tipW=260, tipX=Math.min(Math.max(r.left,4),window.innerWidth-tipW-4);
    var tipY=r.top>60?r.top-58:r.bottom+6;
    itip.style.cssText="position:fixed;left:"+tipX+"px;top:"+tipY+"px;display:block;z-index:2147483645;background:var(--bg);border:1px solid var(--acc);border-radius:4px;padding:5px 10px;font-size:11px;color:var(--wht);font-family:var(--mono);pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.6);max-width:"+tipW+"px;";
  }
  let pickFrame = 0;
  let pickPoint;
  iov.addEventListener("pointermove", event => {
    if (!inspecting || event.pointerType === "touch") return;
    pickPoint = [event.clientX, event.clientY];
    if (pickFrame) return;
    pickFrame = requestAnimationFrame(() => {
      pickFrame = 0;
      if (inspecting) hlTarget(getTarget(...pickPoint), ...pickPoint);
    });
  }, { passive: true });
  function cancelPick() { stopInspect(); if (_pickCb) { const cb=_pickCb; _pickCb=null; cb(null); } updateSel(); }
  pickBarCancel.addEventListener("click", cancelPick);
  document.addEventListener("keydown",function(e){
    if (e.key !== "Escape") return;
    if (inspecting) { cancelPick(); return; }
    if (ST.domSel && isel.style.display === "block") clearSel();      /* Esc on the page removes the outline */
  });
  /* ── 4.2: persistent outline on the selected element ──
     Follows scroll, resize and layout changes. Hidden while the panel is
     minimized or closed, while picking, and when the node leaves the page. */
  let _selHidden = false, _selRaf = 0, _selKey = "", _selLast = null;
  function clearSel() { _selHidden = true; isel.style.display = "none"; iselLbl.style.display = "none"; }
  function updateSel() {
    if (_selRaf) return;
    _selRaf = requestAnimationFrame(drawSel);
  }
  function drawSel() {
    _selRaf = 0;
    const n = ST.domSel;
    let x = null;
    try { x = n ? (n) : null; } catch (e) {}
    if (x && x.nodeType === 3) x = x.parentElement;
    if (!visible || inspecting || !x || x.nodeType !== 1 || !x.isConnected || x === document.documentElement || x === document.body) {
      isel.style.display = "none"; iselLbl.style.display = "none"; _selKey = ""; return;
    }
    if (x !== _selLast) { _selHidden = false; _selLast = x; }
    if (_selHidden) return;
    const r = x.getBoundingClientRect();
    const panelTop = root.getBoundingClientRect().top;
    const key = [r.left, r.top, r.width, r.height, panelTop, window.innerWidth].map(Math.round).join(",");
    if (key === _selKey) return;
    _selKey = key;
    if (r.bottom < 0 || r.top > panelTop || r.right < 0 || r.left > window.innerWidth || (r.width === 0 && r.height === 0)) {
      isel.style.display = "none"; iselLbl.style.display = "none"; return;
    }
    isel.style.left = r.left + "px"; isel.style.top = r.top + "px";
    isel.style.width = Math.max(2, r.width) + "px";
    isel.style.height = Math.max(2, Math.min(r.height, panelTop - r.top)) + "px";
    isel.style.display = "block";
    iselLbl.textContent = "";
    iselLbl.appendChild(sp("mdt-tag", x.tagName.toLowerCase()));
    if (x.id) iselLbl.appendChild(sp(null, "#" + x.id));
    if (x.className && typeof x.className === "string" && x.className.trim()) {
      x.className.trim().split(/\s+/).slice(0, 2).forEach(function (c) { iselLbl.appendChild(sp("mdt-bc-cls", "." + c)); });
    }
    iselLbl.appendChild(sp("mdt-isel-sz", " " + Math.round(r.width) + "\u00d7" + Math.round(r.height)));
    iselLbl.style.display = "block";
    const lh = 20, lx = Math.min(Math.max(r.left, 2), Math.max(2, window.innerWidth - iselLbl.offsetWidth - 2));
    const ly = r.top >= lh + 2 ? r.top - lh - 1 : Math.min(r.bottom + 1, panelTop - lh - 1);
    iselLbl.style.left = lx + "px"; iselLbl.style.top = Math.max(0, ly) + "px";
  }
  window.addEventListener("scroll", updateSel, { passive: true, capture: true });
  window.addEventListener("resize", updateSel, { passive: true });
  /* layout changes that fire no event (animations, content loading): cheap
     poll, only while there is something to follow */
  setInterval(function () { if (visible && ST.domSel && !_selHidden && !document.hidden) updateSel(); }, 300);
  /* A plugin can ask for one element (api.page.pick()) instead of opening Elements */
  let _pickCb = null;
  function pickElement() {
    return new Promise(function (res) { if (_pickCb) _pickCb(null); _pickCb = res; if (!inspecting) startInspect(); });
  }
  function finishPick(t) {
    stopInspect();
    if (_pickCb) { const cb = _pickCb; _pickCb = null; cb(t || null); return; }
    switchTab("elements"); renderDom(document.documentElement, t); if (t) selectDomNode(t);
  }
  iov.addEventListener("click", event => {
    if (!inspecting) return;
    event.preventDefault();
    event.stopPropagation();
    const target = getTarget(event.clientX, event.clientY);
    if (target) finishPick(target);
  });

  /* ═══════════════════════════════════════════════════════════
     SOURCES PANEL
  ═══════════════════════════════════════════════════════════ */

  /* Build file tree structure from script/stylesheet URLs */
  function buildFileTree(files) {
    const root = { name:"top", children:Object.create(null), files:[], type:"root" };
    files.forEach(f => {
      let urlObj;
      try { urlObj = new URL(f.url); } catch { urlObj = null; }
      if (!urlObj) { root.files.push(f); return; }
      const host = urlObj.hostname;
      if (!root.children[host]) root.children[host] = { name:host, children:Object.create(null), files:[], type:"host" };
      const hostNode = root.children[host];
      const parts = urlObj.pathname.split("/").filter(Boolean);
      const fname = f.name || (parts.pop() || urlObj.pathname) + urlObj.search;
      if (f.name) parts.pop();
      let cur = hostNode;
      parts.forEach(part => {
        if (!cur.children[part]) cur.children[part] = { name:part, children:Object.create(null), files:[], type:"dir" };
        cur = cur.children[part];
      });
      cur.files.push({ ...f, name: fname });
    });
    return root;
  }

  function renderFileTree(node, depth, container) {
    // Root node: render children directly
    if (node.type === "root") {
      // "top" virtual node
      const topRow = el("div","mdt-tree-node");
      topRow.style.paddingLeft = "4px";
      const arr = el("div","mdt-tree-arrow open"); arr.textContent="▶"; topRow.appendChild(arr);
      const ico = el("div","mdt-tree-icon"); ico.textContent="▼"; ico.style.display="none"; topRow.appendChild(ico);
      const lbl = el("div","mdt-tree-label"); lbl.textContent="top"; topRow.appendChild(lbl);
      container.appendChild(topRow);
      const childWrap = el("div","mdt-tree-children open");
      Object.values(node.children).forEach(child => renderFileTree(child, depth+1, childWrap));
      node.files.forEach(f => renderFileLeaf(f, depth+1, childWrap));
      container.appendChild(childWrap);
      topRow.addEventListener("click", () => {
        const open = childWrap.classList.toggle("open");
        arr.textContent = open ? "▶" : "▶";
        arr.classList.toggle("open", open);
      });
      return;
    }
    // Host or directory node
    const row = el("div","mdt-tree-node");
    row.style.paddingLeft = (depth * 14 + 4) + "px";
    const arr = el("div","mdt-tree-arrow open"); arr.textContent="▶"; row.appendChild(arr);
    const ico = el("div","mdt-tree-icon");
    ico.textContent = node.type === "host" ? "☁" : "📁";
    ico.style.fontSize = "11px";
    row.appendChild(ico);
    const lbl = el("div","mdt-tree-label"); lbl.textContent = node.name; row.appendChild(lbl);
    container.appendChild(row);
    const childWrap = el("div","mdt-tree-children open");
    Object.values(node.children).forEach(child => renderFileTree(child, depth+1, childWrap));
    node.files.forEach(f => renderFileLeaf(f, depth+1, childWrap));
    container.appendChild(childWrap);
    row.addEventListener("click", e => {
      e.stopPropagation();
      const open = childWrap.classList.toggle("open");
      arr.classList.toggle("open", open);
    });
  }

  function renderFileLeaf(f, depth, container) {
    const row = el("div","mdt-tree-node"+(ST.srcActiveTab&&ST.srcActiveTab.url===f.url?" selected":""));
    row.style.paddingLeft = (depth * 14 + 18) + "px";
    const ico = el("div","mdt-tree-icon"); ico.textContent = f.type==="js"?"📄":(f.type==="css"?"🎨":(f.type==="html"?"🌐":"📄")); ico.style.fontSize="11px"; row.appendChild(ico);
    const lbl = el("div","mdt-tree-label"); lbl.textContent = f.name||f.url.split("/").pop()||f.url; lbl.title = f.url; row.appendChild(lbl);
    container.appendChild(row);
    function doSelect(e) {
      e.stopPropagation();
      openSrcTab(f);
      srcNav.querySelectorAll(".mdt-tree-node").forEach(n=>n.classList.remove("selected"));
      row.classList.add("selected");
    }
    row.addEventListener("click", doSelect);   /* click never fires after a scroll gesture */
  }

  let sourceInventory = "";
  function collectSources() {
    const scripts = Array.from(document.scripts).map(s=>s.src).filter(Boolean);
    const styles  = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l=>l.href).filter(Boolean);
    // Include the current HTML document as the first entry
    const docUrl = location.href;
    const docName = (location.pathname.split("/").filter(Boolean).pop()) || "index.html";
    if (IS_MOBILE && !sourceInventory && sourceNavMode === "page") setSourceNavigatorOpen(true);
    const list = new Map([[docUrl, { url: docUrl, type: "html", name: docName, isDoc: true }]]);
    const add = (url, type) => {
      if (/^(?:https?:|blob:)/.test(url) && !list.has(url)) list.set(url, { url, type });
    };
    scripts.forEach(url => add(url, "js"));
    styles.forEach(url => add(url, "css"));
    for (const entry of ST.net) {
      if (entry.historical) continue;
      if (entry.type === "script" || /(?:javascript|ecmascript)/i.test(entry.mime || "")) add(entry.url, "js");
      if (entry.type === "css" || /^text\/css/i.test(entry.mime || "")) add(entry.url, "css");
    }
    // CSS imports and adopted sources can appear in CSSOM without a link tag.
    const seen = new Set();
    function walkSheets(sheets) {
      for (const sheet of sheets) {
        if (seen.has(sheet)) continue;
        seen.add(sheet);
        if (sheet.href) add(sheet.href, "css");
        try { for (const rule of sheet.cssRules || []) if (rule.styleSheet) walkSheets([rule.styleSheet]); } catch {}
      }
    }
    walkSheets(document.styleSheets);
    ST.srcFiles = [...list.values()];
    const signature = ST.srcFiles.map(file => file.type + ":" + file.url).join("\n");
    if (sourceNavMode === "page" && (sourceInventory !== signature || !srcNav.children.length)) {
      sourceInventory = signature;
      const previousScroll = srcNav.scrollTop;
      const tree = buildFileTree(ST.srcFiles);
      srcNav.replaceChildren();
      renderFileTree(tree, 0, srcNav);
      srcNav.scrollTop = previousScroll;
    }

    // Show empty state in editor if no tab open
    if (!ST.srcActiveTab) {
      updateSourceControls();
      sbLeft.replaceChildren(srcPrettyBtn);
      srcCode.textContent = "";
      const empty = el("div"); empty.id = "mdt-src-code-empty";
      var emptyInner = el("div");
      var emptyIcon = el("div"); emptyIcon.style.cssText="font-size:28px;margin-bottom:12px"; emptyIcon.textContent="📄"; emptyInner.appendChild(emptyIcon);
      var emptyTitle = el("div"); emptyTitle.style.cssText="color:var(--wht);margin-bottom:6px"; emptyTitle.textContent="Select a file to view its source"; emptyInner.appendChild(emptyTitle);
      var emptyDesc = el("div"); emptyDesc.style.fontSize="12px"; emptyDesc.textContent="Scripts and stylesheets from this page appear in the file tree"; emptyInner.appendChild(emptyDesc);
      empty.appendChild(emptyInner);
      srcCode.appendChild(empty);
      sbCoverage.textContent = "Coverage: n/a";
    }
  }

  /* ════════════════════════════════════════════════════
     SNIPPETS — create/edit/run/persist JS snippets
  ════════════════════════════════════════════════════ */

  const snippetKeyPrefix = "glow:snippet:";
  let snippetReadFailed = false;

  function readSavedSnippet(key) {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch (error) {
      if (error instanceof SyntaxError) return null;
      throw error;
    }
    if (!saved || typeof saved.name !== "string" || typeof saved.code !== "string") return null;
    return { id: key.slice(snippetKeyPrefix.length), name: saved.name, code: saved.code, persisted: true };
  }

  function loadSavedSnippets() {
    try {
      return Object.keys(localStorage).filter(key => key.startsWith(snippetKeyPrefix))
        .sort().map(readSavedSnippet).filter(Boolean);
    } catch {
      snippetReadFailed = true;
      return [];
    }
  }

  function saveSnippet(snip, changes = {}) {
    Object.assign(snip, changes);
    const hadPendingChanges = Boolean(snip.pending);
    snip.pending = { ...snip.pending, ...changes };
    try {
      // Read the current record so an edit in one tab preserves a separate rename in another.
      const key = snippetKeyPrefix + snip.id;
      const previous = readSavedSnippet(key);
      if (snip.persisted && !previous) throw new Error("The saved copy was removed from this site.");
      const { name, code } = { ...(previous || snip), ...snip.pending };
      localStorage.setItem(key, JSON.stringify({ name, code }));
      snip.persisted = true;
      snip.pending = null;
    } catch (error) {
      if (!hadPendingChanges) toast("Could not save this snippet: " + error.message);
    }
    updateSnippetSaveStatus();
  }

  function updateSnippetSaveStatus() {
    const status = $q("#mdt-snippet-save-status");
    if (!status) return;
    const unsaved = ST.snippets.some(snip => snip.pending);
    const message = unsaved ? "Unsaved changes will be lost when you leave this page." :
      snippetReadFailed ? "Could not load saved snippets from this site." :
      "Saves on this site. Site scripts can read saved snippets.";
    if (status.textContent !== message) status.textContent = message;
    status.classList.toggle("warn", unsaved || snippetReadFailed);
  }

  function genSnipId() { return "snip_"+ Date.now() + "_" + Math.random().toString(36).slice(2,6); }

  function showSnippetsNav() {
    showSourceNavigator("snippets");
    srcNav.textContent = "";
    srcNav.style.display = "";

    // On mobile: give the nav more height when it lists snippets
    if (IS_MOBILE) {
      srcNav.style.height = "45vh";
    }

    var navWrap = el("div"); navWrap.id="mdt-snippets-nav"; srcNav.appendChild(navWrap);

    /* Header */
    var hdr = el("div"); hdr.id="mdt-snippets-nav-hdr"; navWrap.appendChild(hdr);
    var lbl = el("span"); lbl.textContent="Snippets"; hdr.appendChild(lbl);
    var newBtn = el("button"); newBtn.id="mdt-snippets-new-btn"; newBtn.textContent="+"; newBtn.title="New snippet";
    newBtn.addEventListener("click", function(){ createSnippet(); });
    hdr.appendChild(newBtn);
    const status = el("div");
    status.id = "mdt-snippet-save-status";
    status.setAttribute("role", "status");
    navWrap.appendChild(status);
    updateSnippetSaveStatus();

    /* List */
    var list = el("div"); list.id="mdt-snippets-list"; navWrap.appendChild(list);
    renderSnippetList(list);

  }

  function renderSnippetList(list) {
    list.textContent = "";
    if (!ST.snippets.length) {
      var empty = el("div");
      empty.style.cssText = "padding:20px 12px;color:var(--dim);font-size:11px;font-family:var(--ui);text-align:center;line-height:1.8;";
      var ei = el("div"); ei.style.cssText="font-size:24px;margin-bottom:8px;opacity:.4;"; ei.textContent="📝";
      var et = el("div"); et.style.cssText="color:var(--wht);opacity:.6;font-weight:600;"; et.textContent="No snippets yet";
      var es = el("div"); es.textContent="Click + to create your first snippet";
      empty.appendChild(ei); empty.appendChild(et); empty.appendChild(es);
      list.appendChild(empty);
      return;
    }
    ST.snippets.forEach(function(snip) {
      var row = el("div","mdt-snippet-item"+(ST.srcActiveTab?.snipId===snip.id?" active":""));
      row.dataset.snippet = snip.id;

      /* Icon */
      var ic = el("span","snip-icon"); ic.textContent="📝"; row.appendChild(ic);

      /* Name — click to rename inline */
      var nm = el("span","snip-name"); nm.textContent=snip.name; nm.title=snip.name;
      nm.addEventListener("click", function(e){
        e.stopPropagation();
        startInlineRename(snip, nm, row);
      });
      row.appendChild(nm);

      /* Action buttons */
      var actions = el("div","mdt-snip-actions");

      /* ▶ Run */
      var runBtn = el("button","mdt-snip-act run"); runBtn.textContent="▶"; runBtn.title="Run snippet (Ctrl+Enter)";
      runBtn.addEventListener("click", function(e){ e.stopPropagation(); runSnippet(snip); });
      actions.appendChild(runBtn);

      /* ✏ Rename */
      var renBtn = el("button","mdt-snip-act rename"); renBtn.textContent="✏"; renBtn.title="Rename";
      renBtn.addEventListener("click", function(e){
        e.stopPropagation();
        startInlineRename(snip, nm, row);
      });
      actions.appendChild(renBtn);

      /* 🗑 Delete */
      var delBtn = el("button","mdt-snip-act del"); delBtn.textContent="🗑"; delBtn.title="Delete snippet";
      delBtn.addEventListener("click", function(e){
        e.stopPropagation();
        deleteSnippet(snip);
      });
      actions.appendChild(delBtn);

      row.appendChild(actions);

      /* Click row = open editor */
      row.addEventListener("click", function(e){ if (e.target.closest(".mdt-snip-act")) return; openSnippetEditor(snip); });

      /* Right-click = context menu */
      row.addEventListener("contextmenu", function(e){
        e.preventDefault(); e.stopPropagation();
        showSnippetContextMenu(snip, e.clientX, e.clientY);
      });

      list.appendChild(row);
    });
  }

  /* Inline rename — replaces the name with an input inside the row */
  function startInlineRename(snip, nmSpan, row) {
    /* Avoid a double rename */
    if (row.querySelector(".snip-rename-inp")) return;

    var inp = el("input","snip-rename-inp");
    inp.value = snip.name;
    inp.style.flex = "1";
    nmSpan.style.display = "none";
    row.insertBefore(inp, nmSpan.nextSibling);
    inp.focus();
    inp.select();

    function commit() {
      if (!inp.isConnected) return;
      var newName = inp.value.trim();
      if (newName && newName !== snip.name) {
        saveSnippet(snip, { name: newName });
        /* Update the open tab, if any */
        var tab = ST.srcOpenTabs.find(function(t){ return t.snipId === snip.id; });
        if (tab) {
          tab.name = newName;
          const label = [...srcFileTabs.querySelectorAll(".mdt-filetab-name")].find(item => item.title === tab.url);
          if (label) label.textContent = newName;
          const close = label?.nextElementSibling;
          if (close) close.setAttribute("aria-label", "Close " + newName);
        }
      }
      inp.remove();
      nmSpan.textContent = snip.name;
      nmSpan.title = snip.name;
      nmSpan.style.display = "";
    }

    inp.addEventListener("blur", commit);
    inp.addEventListener("keydown", function(e){
      if (e.key === "Enter")  { e.preventDefault(); inp.blur(); }
      if (e.key === "Escape") { inp.remove(); nmSpan.style.display=""; }
    });
    /* Stop click propagation so row click doesn't fire */
    inp.addEventListener("click", function(e){ e.stopPropagation(); });
  }

  function createSnippet() {
    let index = ST.snippets.length + 1;
    while (ST.snippets.some(item => item.name === "Script snippet #" + index)) index++;
    var name = "Script snippet #"+index;
    var defaultCode = "// "+name+"\nconsole.log('Hello from MobiDevTools!');\n";
    var snip = { id:genSnipId(), name:name, code:defaultCode };
    ST.snippets.push(snip);
    saveSnippet(snip);
    showSnippetsNav();
    openSnippetEditor(snip);
  }

  function openSnippetEditor(snip) {
    if (IS_MOBILE) srcNav.style.height = "28vh";
    openSrcTab({ url: "__snip__" + snip.id, type: "js", name: snip.name, isSnippet: true, snipId: snip.id });
  }

  function renderSnippetCode(snip) {
  srcCode.textContent = ""; srcCode.classList.remove("mdt-virt"); _srcView = null;
  updateSnippetStatusBar(snip);

  var wrap = el("div", "mdt-snip-editor-wrap");
  var gutter = el("div", "mdt-snip-gutter");
  var ta = el("textarea", "mdt-snip-ta");
  ta.setAttribute("aria-label", "Snippet code");
  ta.wrap = "off";
  ta.value = snip.code;
  ta.spellcheck = false;
  ta.setAttribute("autocorrect", "off");
  ta.setAttribute("autocapitalize", "off");
  ta.setAttribute("autocomplete", "off");

  function syncGutter() {
    var n = ta.value.split("\n").length;
    var nums = "";
    for (var i = 1; i <= n; i++) nums += i + "\n";
    gutter.textContent = nums;
    gutter.scrollTop = ta.scrollTop;
  }

  ta.addEventListener("input", function() {
    saveSnippet(snip, { code: ta.value });
    syncGutter();
  });
  ta.addEventListener("scroll", function() { gutter.scrollTop = ta.scrollTop; });
  ta.addEventListener("keydown", function(e) {
    if (e.key === "Tab") {
      e.preventDefault();
      var s = ta.selectionStart, end = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(end);
      ta.selectionStart = ta.selectionEnd = s + 2;
      saveSnippet(snip, { code: ta.value }); syncGutter();
    }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); runSnippet(snip);
    }
  });

  wrap.append(gutter, ta);
  srcCode.appendChild(wrap);
  syncGutter();
  // On phones, let the user tap the visible editor to open the keyboard.
  if (!IS_MOBILE) ta.focus({ preventScroll: true });
}

  function renderWorkspaceEditor(fakeFile) {
    srcCode.classList.remove("mdt-virt"); _srcView = null;
  srcCode.textContent = "";
  updateWorkspaceStatusBar(fakeFile);

  // Find the real workspace file so it can be updated
  var match = fakeFile.url.match(/^workspace:\/\/([^\/]+)\/(.+)$/);
  if (!match) {
    var err = el("div");
    err.style.cssText = "padding:20px;color:var(--red);font-family:var(--ui);";
    err.textContent = "Cannot resolve workspace file";
    srcCode.appendChild(err);
    return;
  }
  var wsId = match[1], filePath = match[2];
  var ws = ST.workspaces.find(function(w) { return w.id === wsId; });
  if (!ws) {
    var err2 = el("div");
    err2.style.cssText = "padding:20px;color:var(--red);font-family:var(--ui);";
    err2.textContent = "Workspace was removed";
    srcCode.appendChild(err2);
    return;
  }
  var fileObj = ws.files.get(filePath);
  if (!fileObj) {
    var err3 = el("div");
    err3.style.cssText = "padding:20px;color:var(--red);font-family:var(--ui);";
    err3.textContent = "File not found in workspace";
    srcCode.appendChild(err3);
    return;
  }

  // Wrapper editor: gutter + textarea
  var wrap = el("div", "mdt-snip-editor-wrap");
  var gutter = el("div", "mdt-snip-gutter");
  var ta = el("textarea", "mdt-snip-ta");
  ta.setAttribute("aria-label", "Workspace file");
  ta.wrap = "off";
  ta.value = fileObj.content;
  ta.spellcheck = false;
  ta.setAttribute("autocorrect", "off");
  ta.setAttribute("autocapitalize", "off");
  ta.setAttribute("autocomplete", "off");

  function syncGutter() {
    var n = ta.value.split("\n").length;
    var nums = "";
    for (var i = 1; i <= n; i++) nums += i + "\n";
    gutter.textContent = nums;
    gutter.scrollTop = ta.scrollTop;
  }

  ta.addEventListener("input", function() {
    fileObj.content = ta.value;
    fakeFile._content = ta.value; // Update the fake file too
    fakeFile._dirty = true;        // Mark as modified
    syncGutter();
    updateWorkspaceStatusBar(fakeFile);
    renderFileTabs(); // Refresh to show the "modified" dot
  });

  ta.addEventListener("scroll", function() {
    gutter.scrollTop = ta.scrollTop;
  });

  ta.addEventListener("keydown", function(e) {
    // Tab → 2 spazi
    if (e.key === "Tab") {
      e.preventDefault();
      var s = ta.selectionStart, end = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(end);
      ta.selectionStart = ta.selectionEnd = s + 2;
      fileObj.content = ta.value;
      fakeFile._content = ta.value;
      fakeFile._dirty = true;
      syncGutter();
      updateWorkspaceStatusBar(fakeFile);
      return;
    }
    // Ctrl+S → download
    if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      downloadWorkspaceFile(fileObj);
      fakeFile._dirty = false;
      updateWorkspaceStatusBar(fakeFile);
      renderFileTabs();
    }
  });

  wrap.append(gutter, ta);
  srcCode.appendChild(wrap);
  syncGutter();
  if (!IS_MOBILE) ta.focus({ preventScroll: true });
}

function updateWorkspaceStatusBar(fakeFile) {
  var sbLeft = $q("#mdt-src-statusbar .sb-left");
  if (!sbLeft) return;
  sbLeft.textContent = "";
  sbCoverage.textContent = "Workspace";

  // Indicatore "modificato"
  if (fakeFile._dirty) {
    var dot = el("span");
    dot.style.cssText = "color:var(--org);font-size:13px;margin-right:6px;";
    dot.textContent = "●";
    dot.title = "Unsaved changes";
    sbLeft.appendChild(dot);
  }

  // Download button
  var dlBtn = el("button");
  dlBtn.style.cssText = "background:" + (fakeFile._dirty ? "var(--org)" : "transparent") + ";border:" + (fakeFile._dirty ? "none" : "1px solid rgba(255,255,255,.3)") + ";color:" + (fakeFile._dirty ? "var(--glow-on-fill, #1e1e1e)" : "#fff") + ";border-radius:3px;padding:2px 10px;font-size:11px;font-weight:700;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  dlBtn.textContent = "💾 Download";
  dlBtn.title = "Download workspace file (Ctrl+S)";
  dlBtn.addEventListener("click", function() {
    var match = fakeFile.url.match(/^workspace:\/\/([^\/]+)\/(.+)$/);
    if (!match) return;
    var ws = ST.workspaces.find(function(w) { return w.id === match[1]; });
    if (!ws) return;
    var fileObj = ws.files.get(match[2]);
    if (!fileObj) return;
    downloadWorkspaceFile(fileObj);
    fakeFile._dirty = false;
    updateWorkspaceStatusBar(fakeFile);
    renderFileTabs();
  });
  sbLeft.appendChild(dlBtn);

  // Hint
  var hint = el("span");
  hint.style.cssText = "font-size:10px;color:rgba(255,255,255,.6);margin-left:8px;font-family:var(--ui);";
  hint.textContent = "Ctrl+S to download";
  sbLeft.appendChild(hint);
}

function downloadWorkspaceFile(fileObj) {
  dlText(fileObj.name, fileObj.content);
  logMsg("info", "💾 Downloaded: " + fileObj.name);
}

  function updateSnippetStatusBar(snip) {
    /* Replace pretty-print btn with Run button in statusbar */
    var sbLeft = $q("#mdt-src-statusbar .sb-left");
    if (!sbLeft) return;
    sbLeft.textContent="";
    var runBtn = el("button","mdt-snip-run-btn");
    runBtn.appendChild(tx("▶ Run snippet"));
    runBtn.title="Run snippet (Ctrl+Enter)";
    runBtn.addEventListener("click", function(){ runSnippet(snip); });
    sbLeft.appendChild(runBtn);
    var hint = el("span"); hint.style.cssText="font-size:10px;color:rgba(255,255,255,.6);margin-left:8px;font-family:var(--ui);";
    hint.textContent="Ctrl+Enter";
    sbLeft.appendChild(hint);
    sbCoverage.textContent = "Snippet";
  }

  function runSnippet(snip) {
    /* Switch to console to see output */
    switchTab("console");
    logMsg("info","\u25b6 Running snippet: "+snip.name);
    evaluate(snip.code).then(function (r) {
      if (r.ok) { ST.lastResult = r.value; if (r.value !== undefined) addLog({ type: "result", args: [r.value] }); }
      else addLog({ type: "error", msg: "Uncaught " + errText(r.error) });
    });
  }

  function renameSnippet(snip) {
    var nm = prompt("Rename snippet:", snip.name);
    if (!nm || !nm.trim()) return;
    saveSnippet(snip, { name: nm.trim() });
    showSnippetsNav();
    /* Update open tab name */
    var tab = ST.srcOpenTabs.find(function(t){return t.snipId===snip.id;});
    if (tab) { tab.name=snip.name; renderFileTabs(); }
  }

  function deleteSnippet(snip) {
    if (!confirm('Delete snippet: '+snip.name+'?')) return;
    if (snip.persisted) {
      try { localStorage.removeItem(snippetKeyPrefix + snip.id); } catch (error) {
        toast("Could not delete this snippet: " + error.message);
        return;
      }
    }
    ST.snippets = ST.snippets.filter(function(s){return s.id!==snip.id;});
    /* Close tab if open */
    closeSourceTabs(file => file.snipId === snip.id);
    showSnippetsNav();
  }

  function showSnippetContextMenu(snip, x, y) {
    activeDismiss?.();
    var menu = el("div"); menu.id="__snip_ctx";
    menu.style.cssText="position:fixed;z-index:2147483647;background:var(--bg2);border:1px solid var(--bdr);border-radius:5px;box-shadow:0 6px 24px rgba(0,0,0,.8);font-size:12px;font-family:var(--ui);min-width:170px;overflow:hidden;padding:4px 0;";
    function mkI(icon,label,action,danger){
      var item=el("div"); item.style.cssText="display:flex;align-items:center;gap:8px;padding:7px 14px;cursor:pointer;color:"+(danger?"var(--red)":"var(--wht)")+";transition:background .08s;-webkit-tap-highlight-color:transparent;";
      var ic=el("span"); ic.textContent=icon; ic.style.cssText="font-size:13px;width:18px;text-align:center;flex-shrink:0;";
      var lb=el("span"); lb.textContent=label; lb.style.flex="1";
      item.appendChild(ic); item.appendChild(lb);
      item.addEventListener("mouseenter",function(){item.style.background="var(--bg3)";});
      item.addEventListener("mouseleave",function(){item.style.background="";});
      item.addEventListener("click",function(e){e.stopPropagation();menu.remove();action();});
      return item;
    }
    menu.appendChild(mkI("▶","Run snippet",function(){runSnippet(snip);}));
    menu.appendChild(mkI("✏️","Rename",function(){renameSnippet(snip);}));
    menu.appendChild(mkI("📋","Copy code",function(){ void copyText(snip.code); }));
    menu.appendChild(mkI("🗑","Delete",function(){deleteSnippet(snip);},true));
    placeContextMenu(menu, x, y);
    onOutsideClick(menu, function(){ menu.remove(); });
  }
  onLongPress(srcNav, event => event.target.closest("button, input") ? null : event.target.closest(".mdt-snippet-item"), (row, x, y) => {
    const snip = ST.snippets.find(item => item.id === row.dataset.snippet);
    if (snip) showSnippetContextMenu(snip, x, y);
  });
  /* ════════════════════════════════════════════════════
   WORKSPACE — Import cartella locale (read-only)
   Funziona su Firefox Mobile, Firefox Desktop e Chrome.
══════════════════════════════════════════════════════ */

// Cache of loaded workspace files: path → {file, content, type}
ST.workspaces = ST.workspaces || [];

function showWorkspaceNav() {
  showSourceNavigator("workspace");
  srcNav.textContent = "";
  srcNav.style.display = "";

  var wrap = el("div");
  wrap.style.cssText = "display:flex;flex-direction:column;height:100%;";

  // Header with title and "Add folder" button
  var hdr = el("div");
  hdr.style.cssText = "display:flex;align-items:center;justify-content:space-between;padding:6px 10px;border-bottom:1px solid var(--bdr);background:var(--bg2);flex-shrink:0;min-height:32px;";

  var lbl = el("span");
  lbl.style.cssText = "font-size:10px;font-weight:600;color:var(--dim);font-family:var(--ui);text-transform:uppercase;letter-spacing:.06em;";
  lbl.textContent = "Workspaces (" + ST.workspaces.length + ")";
  hdr.appendChild(lbl);

  var addBtn = el("button");
  addBtn.style.cssText = "background:var(--acc);border:none;color:var(--glow-on-fill, #1e1e1e);border-radius:3px;padding:4px 10px;font-size:11px;font-weight:700;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;";
  addBtn.textContent = "+ Folder";
  addBtn.title = "Add another folder to workspace";
  addBtn.addEventListener("click", () => pickWorkspaceFiles(true));
  const addFiles = addBtn.cloneNode(false);
  addFiles.textContent = "+ Files";
  addFiles.title = "Add individual files to workspace";
  addFiles.addEventListener("click", () => pickWorkspaceFiles(false));
  const actions = el("div"); actions.style.cssText = "display:flex;gap:6px;flex-shrink:0";
  if ("webkitdirectory" in el("input")) actions.appendChild(addBtn);
  actions.appendChild(addFiles);
  hdr.appendChild(actions);

  wrap.appendChild(hdr);

  // Lista workspaces
  var list = el("div");
  list.style.cssText = "flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;";
  wrap.appendChild(list);

  if (!ST.workspaces.length) {
    var empty = el("div");
    empty.style.cssText = "padding:20px 14px;color:var(--dim);font-size:11px;font-family:var(--ui);text-align:center;line-height:1.8;";
    var ei = el("div"); ei.style.cssText = "font-size:32px;margin-bottom:10px;opacity:.4;"; ei.textContent = "📂";
    var et = el("div"); et.style.cssText = "color:var(--wht);opacity:.7;font-weight:600;margin-bottom:4px;"; et.textContent = "No folders loaded";
    var es = el("div"); es.textContent = "Choose a folder or select individual source files.";
    empty.appendChild(ei); empty.appendChild(et); empty.appendChild(es);
    list.appendChild(empty);
  } else {
    ST.workspaces.forEach(function(ws) {
      list.appendChild(renderWorkspaceCard(ws));
    });
  }

  srcNav.appendChild(wrap);
  if (IS_MOBILE) srcNav.style.height = "50vh";
}

// One collapsible "card" per workspace
function renderWorkspaceCard(ws) {
  var card = el("div");
  card.style.cssText = "border-bottom:1px solid var(--bdr);";

  // Workspace header (name + actions)
  var head = el("div");
  head.style.cssText = "display:flex;align-items:center;gap:6px;padding:6px 10px;background:var(--bg1);cursor:pointer;-webkit-tap-highlight-color:transparent;min-height:30px;";

  var arr = el("span");
  arr.style.cssText = "color:var(--dim);font-size:9px;width:10px;text-align:center;transition:transform .15s;flex-shrink:0;";
  arr.textContent = "▶";
  if (ws._expanded !== false) {
    arr.style.transform = "rotate(90deg)";
  }
  head.appendChild(arr);

  var folderIcon = el("span");
  folderIcon.style.cssText = "font-size:13px;flex-shrink:0;";
  folderIcon.textContent = "📁";
  head.appendChild(folderIcon);

  var nameEl = el("span");
  nameEl.style.cssText = "flex:1;color:var(--wht);font-family:var(--ui);font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
  nameEl.textContent = ws.name;
  nameEl.title = ws.name + " (" + ws.files.size + " files)";
  head.appendChild(nameEl);

  var count = el("span");
  count.style.cssText = "color:var(--dim);font-size:10px;font-family:var(--ui);flex-shrink:0;";
  count.textContent = ws.files.size + " files";
  head.appendChild(count);

  // Remove-workspace button
  var rmBtn = el("button");
  rmBtn.style.cssText = "background:transparent;border:none;color:var(--dim);cursor:pointer;padding:4px 6px;font-size:13px;border-radius:3px;-webkit-tap-highlight-color:transparent;flex-shrink:0;";
  rmBtn.textContent = "✕";
  rmBtn.title = "Remove this workspace";
  rmBtn.addEventListener("click", function(e) {
    e.stopPropagation();
    if (confirm('Remove workspace "' + ws.name + '"?')) {
      ST.workspaces = ST.workspaces.filter(function(w) { return w.id !== ws.id; });
      // Also close any open tabs of this workspace
      closeSourceTabs(file => file.isWorkspace && file.url.startsWith("workspace://" + ws.id + "/"));
      showWorkspaceNav();
    }
  });
  head.appendChild(rmBtn);

  card.appendChild(head);

  // Workspace content (file tree)
  var body = el("div");
  body.style.cssText = "background:var(--bg);";
  if (ws._expanded === false) body.style.display = "none";
  card.appendChild(body);

  renderWorkspaceTree(ws, body);

  // Toggle espansione
  head.addEventListener("click", function() {
    ws._expanded = !(ws._expanded !== false);
    if (ws._expanded) {
      body.style.display = "";
      arr.style.transform = "rotate(90deg)";
    } else {
      body.style.display = "none";
      arr.style.transform = "rotate(0deg)";
    }
  });

  return card;
}

function pickWorkspaceFiles(directory) {
  var inp = document.createElement("input");
  inp.type = "file";
  inp.style.display = "none";
  if (directory) inp.setAttribute("webkitdirectory", "");
  inp.setAttribute("multiple", "");

  inp.addEventListener("change", function() {
    var files = Array.from(inp.files || []);
    if (!files.length) { inp.remove(); return; }

    var rootName = files[0].webkitRelativePath.split("/")[0] || "Selected files";

    // If a workspace with the same name exists, add a suffix
    var existingNames = ST.workspaces.map(function(w) { return w.name; });
    var finalName = rootName;
    var suffix = 2;
    while (existingNames.includes(finalName)) {
      finalName = rootName + " (" + suffix + ")";
      suffix++;
    }

    var wsId = "ws_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    var newWs = {
      id: wsId,
      name: finalName,
      files: new Map(),
      addedAt: Date.now(),
      _expanded: true
    };

    // Filters: folders that are ALWAYS excluded
    var EXCLUDE_DIRS = /(^|\/)(node_modules|\.git|\.svn|\.hg|dist|build|\.next|\.nuxt|\.cache|coverage|target|\.idea|\.vscode|\.DS_Store|__pycache__|\.pytest_cache|venv|\.venv|env)(\/|$)/i;

    var TEXT_EXTS = ["js","mjs","cjs","jsx","ts","tsx","css","scss","sass","less","html","htm","xml","svg","json","md","txt","yml","yaml","vue","svelte","php","py","rb","go","java","c","cpp","h","hpp","sh","bash","zsh","rs","toml","ini","conf","env","gitignore","editorconfig"];

    var loaded = 0, skipped = 0;
    var totalToLoad = 0;

    // Pre-filtra per sapere quanti file caricheremo davvero
    var validFiles = files.filter(function(f) {
      if (EXCLUDE_DIRS.test(f.webkitRelativePath)) { skipped++; return false; }
      if (f.size > 2 * 1024 * 1024) { skipped++; return false; }
      var ext = (f.name.split(".").pop() || "").toLowerCase();
      var nameNoExt = f.name.startsWith(".") ? f.name.slice(1) : "";
      if (!TEXT_EXTS.includes(ext) && !TEXT_EXTS.includes(nameNoExt)) { skipped++; return false; }
      return true;
    });
    totalToLoad = validFiles.length;

    if (!totalToLoad) {
      toast("No supported text files selected");
      logMsg("warn", "📁 No readable text files found in \"" + rootName + "\" (skipped " + skipped + ")");
      inp.remove();
      return;
    }

    logMsg("info", "📁 Loading " + totalToLoad + " files from \"" + finalName + "\"…");

    function finalize() {
      if (newWs.files.size) {
        ST.workspaces.push(newWs);
        toast("Imported " + newWs.files.size + " file(s)" + (skipped ? " · " + skipped + " skipped" : ""));
        if (sourceNavMode === "workspace") showWorkspaceNav();
      } else toast("Could not read the selected files");
      inp.remove();
    }

    validFiles.forEach(function(f) {
      var reader = new FileReader();
      reader.onload = function() {
        var ext = (f.name.split(".").pop() || "").toLowerCase();
        const path = f.webkitRelativePath || rootName + "/" + f.name;
        newWs.files.set(path, {
          path,
          name: f.name,
          content: reader.result,
          type: detectFileType(ext),
          size: f.size,
          ext: ext
        });
        loaded++;
        if (loaded === totalToLoad) finalize();
      };
      reader.onerror = function() {
        skipped++;
        loaded++;
        if (loaded === totalToLoad) finalize();
      };
      reader.readAsText(f);
    });
  });
  inp.addEventListener("cancel", () => inp.remove(), { once: true });

  inp.style.display = "none";
  SHADOW.appendChild(inp);
  inp.click();
}

function detectFileType(ext) {
  if (["js","mjs","cjs","jsx","ts","tsx","vue","svelte"].includes(ext)) return "js";
  if (["css","scss","sass","less"].includes(ext)) return "css";
  if (["html","htm","xml","svg"].includes(ext)) return "html";
  if (ext === "json") return "json";
  return "text";
}

function renderWorkspaceTree(ws, container) {
  // Costruisci tree dalle path
  var tree = { children: Object.create(null), files: [], name: ws.name };
  ws.files.forEach(function(f) {
    var parts = f.path.split("/").slice(1); // skip root name
    var fname = parts.pop();
    var cur = tree;
    parts.forEach(function(p) {
      if (!cur.children[p]) cur.children[p] = { children: Object.create(null), files: [], name: p };
      cur = cur.children[p];
    });
    cur.files.push(Object.assign({}, f, { _displayName: fname }));
  });

  function renderNode(node, depth, parent) {
    // Folders first, sorted
    var dirNames = Object.keys(node.children).sort();
    dirNames.forEach(function(dirName) {
      var child = node.children[dirName];
      var row = el("div", "mdt-tree-node");
      row.style.paddingLeft = (depth * 14 + 4) + "px";
      var arr = el("div", "mdt-tree-arrow"); arr.textContent = "▶"; row.appendChild(arr);
      var ico = el("div", "mdt-tree-icon"); ico.textContent = "📁"; ico.style.fontSize = "11px"; row.appendChild(ico);
      var lb = el("div", "mdt-tree-label"); lb.textContent = child.name; row.appendChild(lb);
      parent.appendChild(row);

      var childWrap = el("div", "mdt-tree-children");
      renderNode(child, depth + 1, childWrap);
      parent.appendChild(childWrap);

      row.addEventListener("click", function(e) {
        e.stopPropagation();
        var open = childWrap.classList.toggle("open");
        arr.classList.toggle("open", open);
      });
    });

    // Then files, sorted
    var sortedFiles = node.files.slice().sort(function(a, b) {
      return a._displayName.localeCompare(b._displayName);
    });
    sortedFiles.forEach(function(f) {
      var row = el("div", "mdt-tree-node");
      row.style.paddingLeft = (depth * 14 + 18) + "px";
      var ico = el("div", "mdt-tree-icon");
      ico.textContent = f.type === "js" ? "📄" : f.type === "css" ? "🎨" : f.type === "html" ? "📃" : f.type === "json" ? "🔧" : "📋";
      ico.style.fontSize = "11px"; row.appendChild(ico);
      var lb = el("div", "mdt-tree-label"); lb.textContent = f._displayName; lb.title = f.path;
      row.appendChild(lb);
      parent.appendChild(row);

      function openWorkspaceFile(e) {
        if (e) { e.stopPropagation(); e.preventDefault(); }
        srcNav.querySelectorAll(".mdt-tree-node").forEach(function(n) { n.classList.remove("selected"); });
        row.classList.add("selected");
        // Unique URL that includes the workspace id
        var fakeUrl = "workspace://" + ws.id + "/" + f.path;
        var fakeFile = {
          url: fakeUrl,
          type: f.type === "js" || f.type === "css" ? f.type : "text",
          name: f._displayName,
          isWorkspace: true,
          _content: f.content,
          _wsName: ws.name
        };
        openSrcTab(fakeFile);
      }
      row.addEventListener("click", openWorkspaceFile);
    });
  }

  renderNode(tree, 0, container);
}

  function openSrcTab(f) {
    ST.srcActiveTab = ST.srcOpenTabs.find(t => t.url === f.url) || f;
    if (ST.srcActiveTab === f && !ST.srcOpenTabs.includes(f)) ST.srcOpenTabs.push(f);
    renderFileTabs();
    if (IS_MOBILE && !f.isSnippet && !(workspace.enabled && pSources.classList.contains("glow-wide-panel"))) setSourceNavigatorOpen(false);
    loadSrcFile(ST.srcActiveTab, false);
  }

  function closeSourceTabs(matches) {
    ST.srcOpenTabs = ST.srcOpenTabs.filter(file => !matches(file));
    if (ST.srcActiveTab && matches(ST.srcActiveTab)) {
      ST.srcActiveTab = ST.srcOpenTabs.at(-1) || null;
      if (ST.srcActiveTab) loadSrcFile(ST.srcActiveTab, false);
      else {
        sourceLoad?.abort();
        _srcView = null;
        srcCode.classList.remove("mdt-virt");
        collectSources();
      }
    }
    renderFileTabs();
  }

  function renderFileTabs() {
    updateSourceControls();
    srcNav.querySelectorAll(".mdt-snippet-item").forEach(row => row.classList.toggle("active", row.dataset.snippet === ST.srcActiveTab?.snipId));
    srcFileTabs.textContent = "";
    ST.srcOpenTabs.forEach(f => {
      const tab = el("div","mdt-filetab"+(ST.srcActiveTab&&ST.srcActiveTab.url===f.url?" active":""));
      const ico = el("div","mdt-filetab-icon"); ico.textContent = f.isSnippet?"📝":(f.type==="js"?"📄":(f.type==="css"?"🎨":(f.type==="html"?"🌐":"📄"))); tab.appendChild(ico);
      const nm = el("div","mdt-filetab-name"); nm.textContent = f.name||(f.url.split("/").pop()||f.url); nm.title=f.url||f.name; tab.appendChild(nm);
      const cls = el("button","mdt-filetab-close"); cls.textContent = "✕"; cls.setAttribute("aria-label", "Close " + (f.name || f.url)); tab.appendChild(cls);
      cls.addEventListener("click", e => {
        e.stopPropagation();
        closeSourceTabs(file => file.url === f.url);
      });
      tab.addEventListener("click", () => { ST.srcActiveTab=f; renderFileTabs(); loadSrcFile(f,false); });
      srcFileTabs.appendChild(tab);
    });
  }

  let sourceLoad;
  const sourceCacheOrder = new Map();
  function cacheSource(url, text) {
    ST.srcCache[url] = text;
    sourceCacheOrder.delete(url);
    sourceCacheOrder.set(url, text.length);
    let units = [...sourceCacheOrder.values()].reduce((total, size) => total + size, 0);
    for (const [old, size] of sourceCacheOrder) {
      if (units <= 12 * 1024 * 1024 && sourceCacheOrder.size <= 48) break;
      if (old === url) continue;
      sourceCacheOrder.delete(old);
      delete ST.srcCache[old];
      units -= size;
    }
    return text;
  }
  function pageSnapshot() {
    const clone = document.documentElement.cloneNode(true);
    clone.querySelectorAll(glowSurfaceSelector)
      .forEach(node => node.remove());
    const doctype = document.doctype ? new XMLSerializer().serializeToString(document.doctype) + "\n" : "";
    return doctype + clone.outerHTML;
  }
  function loadSrcFile(f, force) {
    sourceLoad?.abort();
    sourceLoad = null;
    if (f.isSnippet) {
      const snippet = ST.snippets.find(item => item.id === f.snipId);
      if (snippet) { renderSnippetCode(snippet); return; }
    }
    if (f.isWorkspace) {
      renderWorkspaceEditor(f);
      return;
    }
    function display(text) {
      renderSrcCode(text, f.type, f.url);
      updateStatusBar(f, text);
    }
    if ((!force || f.isMapped) && Object.hasOwn(ST.srcCache, f.url)) {
      display(cacheSource(f.url, ST.srcCache[f.url]));
      return;
    }
    if (f.isMapped) {
      srcCode.replaceChildren(sp("mdt-net-note", "This mapped source was evicted. Open the original again from its generated file."));
      return;
    }
    const request = new AbortController();
    sourceLoad = request;
    srcCode.replaceChildren(sp("mdt-net-note", "Loading source…"));
    modules.network.fetch(f.url, { cache: "force-cache", credentials: mdtCred(f.url), signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      }).then(text => {
        if (sourceLoad === request && ST.srcActiveTab?.url === f.url) display(cacheSource(f.url, text));
      }).catch(error => {
        if (request.signal.aborted || sourceLoad !== request || ST.srcActiveTab?.url !== f.url) return;
        if (f.isDoc) {
          display(cacheSource(f.url, pageSnapshot()));
          toast("Original HTML unavailable. Showing the current DOM snapshot.");
        } else srcCode.replaceChildren(sp("mdt-net-note", "Could not load source: " + error.message));
      });
  }

  function updateStatusBar(f, txt) {
    if (!txt) txt = ST.srcCache[f.url]||"";
    let lines = txt ? txt.split("\n").length : 0;
    if (_srcView && _srcView.url === f.url && ST.srcPrettyPrint) lines = _srcView.lines.length;
    sbCoverage.textContent = "Lines: "+lines;
    /* Restore pretty-print button (may have been replaced by snippet run btn) */
    var sbLeft = $q("#mdt-src-statusbar .sb-left");
    if (sbLeft) { sbLeft.textContent=""; srcPrettyBtn.textContent = ST.srcPrettyPrint?"{ } ✓":"{ }"; sbLeft.appendChild(srcPrettyBtn); }
  }

  /* ── Virtualised source viewer: only the visible lines exist in the DOM ── */
  const SRC_LH = IS_MOBILE ? 22 : 19;
  const SRC_PAD = SRC_LH * 4;          /* empty room after the last line */
  const SRC_MAX = 8000000;             /* below every engine's max element height */
  let _srcView = null;
  /* scroll position inside the view -> virtual y (identity unless the file is huge) */
  function srcScale(v, vp) { return v.H < v.realH ? (v.realH - vp) / Math.max(1, v.H - vp) : 1; }
  function srcFirstVisible() {
    const v = _srcView; if (!v) return 0;
    const vp = srcEditorEl.clientHeight || 400, s = Math.max(0, srcEditorEl.scrollTop - v.view.offsetTop);
    return Math.max(0, Math.floor(s * srcScale(v, vp) / SRC_LH));
  }
  function renderSrcCode(txt, type, url) {
    srcCode.textContent = "";
    let content = txt;
    if (ST.srcPrettyPrint) {
      try {
        if (type==="js") content = prettifyJS(txt);
        else if (type==="css") content = prettifyCSS(txt);
        else if (type==="html") content = prettifyHTML(txt);
      } catch(e) { content = txt; }
    }
    const lines = content.split("\n");
    const longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 0);
    if (!ST.srcPrettyPrint && (type === "js" || type === "css") && longest > 1500 && lines.length < 50) {
      const ban = el("div", "mdt-src-banner");
      ban.appendChild(tx("This file looks minified. "));
      const b = el("button", "mdt-chip"); b.textContent = "{ } Pretty-print";
      b.addEventListener("click", togglePretty);
      ban.appendChild(b);
      srcCode.appendChild(ban);
    }
    const view = el("div", "mdt-src-virtual");
    /* 4.4: the editor is the only scroller (the view used to shrink on phones and
       stop at ~50 lines), a few lines of room after the last one, and very long
       files are mapped onto a capped height (browsers limit element height). */
    srcCode.classList.add("mdt-virt");
    const realH = lines.length * SRC_LH + SRC_PAD;
    view.style.height = Math.min(realH, SRC_MAX) + "px";
    view.style.setProperty("--ln-w", (String(lines.length).length * 8 + 22) + "px");
    srcCode.appendChild(view);
    _srcView = { lines: lines, type: type, url: url, view: view, rows: new Map(), bps: ST.srcBreakpoints.get(url) || new Set(), mark: -1, realH: realH, H: Math.min(realH, SRC_MAX), off: 0 };
    srcEditorEl.scrollTop = 0; srcEditorEl.scrollLeft = 0;
    paintSrc();
    renderBreakpoints();
    const pend = ST.srcPendingLine;
    if (pend && pend.url === url) {
      ST.srcPendingLine = null;
      let target = (pend.line || 1) - 1;
      if (pend.needle) {
        const first = String(pend.needle).split(",")[0].trim();
        const i = lines.findIndex(function (l) { return l.indexOf(first) >= 0; });
        if (i >= 0) target = i;
      }
      const focusedView = _srcView;
      requestAnimationFrame(() => { if (_srcView === focusedView) gotoSrcLine(target); });
    }
  }
  function buildSrcLine(i) {
    const v = _srcView, lineNum = i + 1;
    const line = v.lines[i];
    const row = el("div", "mdt-src-line" + (v.bps.has(lineNum) ? " bp" : "") + (v.mark === i ? " hl" : ""));
    row.dataset.line = lineNum;
    row.style.top = (i * SRC_LH + v.off) + "px";
    const ln = el("span", "mdt-src-ln");
    const bpDot = el("span", "bp-dot"); ln.appendChild(bpDot);
    ln.appendChild(tx(lineNum));
    const codeSpan = el("span", "mdt-src-code-txt");
    if (line.length > 3000) {
      codeSpan.textContent = line.slice(0, 3000);
      codeSpan.appendChild(sp("mdt-src-trunc", "  … " + (line.length - 3000) + " more characters (use { } Pretty-print)"));
    } else if (v.type === "js") highlightJS(codeSpan, line);
    else if (v.type === "css") highlightCSS(codeSpan, line);
    else if (v.type === "html") highlightHTML(codeSpan, line);
    else codeSpan.textContent = line;
    row.appendChild(ln); row.appendChild(codeSpan);
    ln.addEventListener("click", function (e) { e.stopPropagation(); toggleBreakpoint(v.url, lineNum, row); });
    row.addEventListener("contextmenu", function (e) {
      e.preventDefault(); e.stopPropagation();
      showSrcContextMenu(v.url, lineNum, row, line, e.clientX, e.clientY);
    });
    return row;
  }
  function paintSrc() {
    const v = _srcView;
    if (!v || !v.view.isConnected) return;
    const s = Math.max(0, srcEditorEl.scrollTop - v.view.offsetTop);
    const h = srcEditorEl.clientHeight || 400;
    const k = srcScale(v, h), top = s * k;
    const off = k === 1 ? 0 : Math.round(s - top);
    const first = Math.max(0, Math.floor(top / SRC_LH) - 40);
    const last = Math.min(v.lines.length, Math.ceil((top + h) / SRC_LH) + 40);
    v.rows.forEach(function (row, i) { if (i < first || i >= last) { row.remove(); v.rows.delete(i); } });
    if (off !== v.off) { v.off = off; v.rows.forEach(function (row, i) { row.style.top = (i * SRC_LH + off) + "px"; }); }
    const frag = document.createDocumentFragment();
    for (let i = first; i < last; i++) if (!v.rows.has(i)) { const r = buildSrcLine(i); v.rows.set(i, r); frag.appendChild(r); }
    v.view.appendChild(frag);
  }
  let _paintQ = false;
  new ResizeObserver(() => {
    if (_srcView && visible && panelShown("sources")) paintSrc();
  }).observe(srcEditorEl);
  srcEditorEl.addEventListener("scroll", function () {
    if (_paintQ) return; _paintQ = true;
    requestAnimationFrame(function () { _paintQ = false; paintSrc(); });
  }, { passive: true });
  function gotoSrcLine(i) {
    const v = _srcView; if (!v || !Number.isFinite(i)) return;
    i = Math.max(0, Math.min(v.lines.length - 1, i));
    v.mark = i;
    const vp = srcEditorEl.clientHeight || 400;
    const y = Math.max(0, i * SRC_LH - Math.max(40, vp / 3));
    srcEditorEl.scrollTop = v.view.offsetTop + y / srcScale(v, vp);
    v.rows.forEach(function (r) { r.remove(); }); v.rows.clear();
    paintSrc();
  }
  /* Open a file (by URL) at a given line — used by console links, listeners, styles */
  function openSourceAt(url, line, needle) {
    if (!panelShown("sources")) switchTab("sources");
    glowRuntime.context.select("source", url);
    if (!ST.srcFiles.length) collectSources();
    let f = ST.srcFiles.find(function (x) { return x.url === url; });
    if (!f && url && url.split("#")[0] === location.href.split("#")[0]) f = ST.srcFiles.find(function (x) { return x.isDoc; });
    if (!f) {
      const type = /\.css(\?|#|$)/i.test(url) ? "css" : /\.(html?|php|aspx?)(\?|#|$)/i.test(url) ? "html" : "js";
      f = { url: url, type: type };
      ST.srcFiles.push(f);
    }
    ST.srcPendingLine = { url: f.url, line: line || 1, needle: needle || null };
    if (ST.srcActiveTab && ST.srcActiveTab.url === f.url && _srcView && _srcView.url === f.url) {
      ST.srcPendingLine = null;
      if (needle) {
        const first = String(needle).split(",")[0].trim();
        const i = _srcView.lines.findIndex(function (l) { return l.indexOf(first) >= 0; });
        if (i >= 0) { gotoSrcLine(i); return; }
      }
      gotoSrcLine((line || 1) - 1); return;
    }
    openSrcTab(f);
  }
  let mapLookup;
  async function showOriginalSource(url, line, column = 1) {
    mapLookup?.abort();
    const controller = new AbortController();
    mapLookup = controller;
    const limit = 1024 * 1024;
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const generated = new URL(url);
      if (generated.origin !== location.origin) throw new Error("Only same-origin source maps are read.");
      async function textOf(target) {
        if (target.origin !== location.origin) throw new Error("Cross-origin source map reads are unavailable.");
        const response = await modules.network.fetch(target.href, { credentials: "same-origin", signal: controller.signal, redirect: "error" });
        if (!response.ok || !response.body) throw new Error("The browser did not expose the source map file.");
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let text = "", length = 0;
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) return text + decoder.decode();
            length += value.length;
            if (length > limit) throw new Error("The source map file exceeds 1 MiB.");
            text += decoder.decode(value, { stream: true });
          }
        } finally { void reader.cancel().catch(() => {}); }
      }
      const source = ST.srcCache[url] ?? await textOf(generated);
      const directives = source.matchAll(/^[ \t]*(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL\s*=\s*([^\s*]+)/gm);
      let reference;
      for (const match of directives) reference = match[1];
      if (!reference) throw new Error("No sourceMappingURL directive was found.");
      const inline = /^data:application\/json(?:;charset=[^;,]+)?(;base64)?,(.*)$/i.exec(reference);
      const mapURL = inline ? generated : new URL(reference, generated);
      const content = inline ? (inline[1] ? new TextDecoder().decode(Uint8Array.from(atob(inline[2]), c => c.charCodeAt(0))) :
        decodeURIComponent(inline[2])) : await textOf(mapURL);
      if (content.length > limit) throw new Error("The source map exceeds 1 MiB.");
      const map = JSON.parse(content);
      const original = sourceMapLocation(map, line, Math.max(0, column - 1));
      if (!original) throw new Error("This generated position has no supported original mapping.");
      if (controller.signal.aborted || !visible) return;
      if (typeof original.content === "string") {
        const virtual = "sourcemap://" + encodeURIComponent(mapURL.href) + "/" + encodeURIComponent(original.file);
        const file = { url: virtual, type: /\.css$/i.test(original.file) ? "css" : "js", name: original.file, isMapped: true };
        cacheSource(virtual, original.content);
        if (!panelShown("sources")) switchTab("sources");
        ST.srcPendingLine = { url: virtual, line: original.line };
        openSrcTab(file);
      } else {
        const root = typeof map.sourceRoot === "string" && map.sourceRoot ? new URL(map.sourceRoot.replace(/\/?$/, "/"), mapURL) : mapURL;
        const originalURL = new URL(original.file, root);
        if (originalURL.origin !== location.origin) throw new Error("Original source content is unavailable to this page.");
        openSourceAt(originalURL.href, original.line);
      }
    } catch (error) {
      if (mapLookup === controller && visible) toast(controller.signal.aborted ? "Source map lookup stopped." : error.message);
    } finally {
      clearTimeout(timeout);
      if (mapLookup === controller) mapLookup = null;
    }
  }

  /* Find in file */
  function findInSource(q, backwards) {
    if (!q) return null;
    const editor = srcCode.querySelector(".mdt-snip-ta");
    if (editor) {
      const matches = [];
      const text = editor.value.toLowerCase(), needle = q.toLowerCase();
      for (let index = text.indexOf(needle); index !== -1; index = text.indexOf(needle, index + needle.length)) matches.push(index);
      if (!matches.length) return null;
      let index = backwards ? matches.findLastIndex(at => at < editor.selectionStart) :
        matches.findIndex(at => at >= editor.selectionEnd);
      if (index < 0) index = backwards ? matches.length - 1 : 0;
      editor.focus({ preventScroll: true });
      editor.setSelectionRange(matches[index], matches[index] + q.length);
      return { n: index + 1, of: matches.length };
    }
    const v = _srcView; if (!v || !q) return 0;
    const ql = q.toLowerCase();
    const hits = [];
    for (let i = 0; i < v.lines.length; i++) if (v.lines[i].toLowerCase().indexOf(ql) >= 0) hits.push(i);
    if (!hits.length) return 0;
    let idx = hits.findIndex(function (h) { return backwards ? h < v.mark : h > v.mark; });
    if (backwards) { const prevs = hits.filter(function (h) { return h < v.mark; }); idx = prevs.length ? hits.indexOf(prevs[prevs.length - 1]) : hits.length - 1; }
    if (idx < 0) idx = 0;
    gotoSrcLine(hits[idx]);
    return { n: idx + 1, of: hits.length };
  }

  onLongPress(srcCode, event => event.target.closest(".mdt-src-line"), (row, x, y) => {
    const url = ST.srcActiveTab?.url;
    const line = Number(row.dataset.line);
    if (url && Number.isInteger(line)) {
      showSrcContextMenu(url, line, row, row.querySelector(".mdt-src-code-txt")?.textContent || "", x, y);
    }
  });

  function toggleBreakpoint(url, line, rowEl) {
    if (!ST.srcBreakpoints.has(url)) ST.srcBreakpoints.set(url, new Set());
    const bps = ST.srcBreakpoints.get(url);
    if (_srcView && _srcView.url === url) _srcView.bps = bps;
    if (bps.has(line)) { bps.delete(line); rowEl?.classList.remove("bp"); }
    else { bps.add(line); rowEl?.classList.add("bp"); }
    renderBreakpoints();
  }

  /* ════════════════════════════════════════════════════════
     SOURCE EDITOR CONTEXT MENU
  ════════════════════════════════════════════════════════ */
  var srcCtxMenu = null;

  function showSrcContextMenu(url, lineNum, rowEl, lineText, x, y) {
    activeDismiss?.();
    /* Remove any existing menu */
    if (srcCtxMenu) { srcCtxMenu.remove(); srcCtxMenu = null; }

    var menu = el("div");
    menu.style.cssText = [
      "position:fixed",
      "z-index:2147483647",
      "background:var(--bg2)",
      "border:1px solid var(--bdr)",
      "border-radius:5px",
      "box-shadow:0 6px 24px rgba(0,0,0,.8)",
      "font-size:12px",
      "font-family:var(--ui)",
      "min-width:210px",
      "overflow:hidden",
      "padding:4px 0",
    ].join(";");

    /* Position — keep inside viewport */
    srcCtxMenu = menu;

    /* ── Helpers ── */
    function mkItem(icon, label, shortcut, action, danger) {
      var item = el("div");
      item.style.cssText = [
        "display:flex",
        "align-items:center",
        "gap:8px",
        "padding:6px 14px",
        "cursor:pointer",
        "color:" + (danger ? "var(--red)" : "var(--wht)"),
        "transition:background .08s",
        "-webkit-tap-highlight-color:transparent",
      ].join(";");
      var ic = el("span"); ic.textContent = icon;
      ic.style.cssText = "font-size:13px;width:18px;text-align:center;flex-shrink:0;";
      var lb = el("span"); lb.textContent = label;
      lb.style.cssText = "flex:1;";
      item.appendChild(ic); item.appendChild(lb);
      if (shortcut) {
        var sc = el("span"); sc.textContent = shortcut;
        sc.style.cssText = "color:var(--dim);font-size:10px;flex-shrink:0;";
        item.appendChild(sc);
      }
      item.addEventListener("mouseenter", function(){ item.style.background = "var(--bg3)"; });
      item.addEventListener("mouseleave", function(){ item.style.background = ""; });
      item.addEventListener("click", function(e) {
        e.stopPropagation();
        closeMenu();
        action();
      });
      return item;
    }

    function mkSep() {
      var s = el("div","mdt-src-ctx-sep"); return s;
    }

    function closeMenu() {
      if (srcCtxMenu) { srcCtxMenu.remove(); srcCtxMenu = null; }
    }

    /* ── Get selected text ── */
    var selText = "";
    try { selText = window.getSelection().toString().trim(); } catch(e){}
    var hasSel = selText.length > 0;

    /* ── Line info header ── */
    var hdr = el("div");
    hdr.style.cssText = "padding:5px 14px 5px;color:var(--dim);font-size:10px;font-family:var(--mono);border-bottom:1px solid var(--bdr);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
    hdr.textContent = "Line " + lineNum + " — " + (url.split("/").pop() || url);
    menu.appendChild(hdr);
    if (/^https?:/.test(url)) menu.append(mkItem("↪", "Show original source from map", "", () => void showOriginalSource(url, lineNum)));

    /* ── Breakpoint section ── */
    var hasBp = ST.srcBreakpoints.has(url) && ST.srcBreakpoints.get(url).has(lineNum);
    menu.appendChild(mkItem(
      hasBp ? "🔴" : "⚪",
      hasBp ? "Remove line bookmark" : "Add line bookmark",
      "Click line number",
      function() { toggleBreakpoint(url, lineNum, rowEl); }
    ));

    /* ── Copy section ── */
    menu.appendChild(mkSep());

    if (hasSel) {
      menu.appendChild(mkItem("⎘", "Copy selection", "", function() {
        void copyText(selText);
      }));
    }

    menu.appendChild(mkItem("📋", "Copy line", "", function() {
      void copyText(lineText);
    }));

    menu.appendChild(mkItem("📄", "Copy file URL", "", function() {
      void copyText(SET.maskCredentials ? maskURL(url) : url);
    }));

    /* ── Search section ── */
    menu.appendChild(mkSep());

    if (hasSel) {
      menu.appendChild(mkItem("🔍", "Search in Console", "", function() {
        switchTab("console");
        /* Pre-fill REPL with selection */
        setTimeout(function() {
          replEl.value = selText;
          replEl.focus();
          autoHRepl();
        }, 100);
      }));

      menu.appendChild(mkItem("🌐", "Search on MDN", "", function() {
        var q = encodeURIComponent(selText);
        /* Open in same tab — works in FF extension context */
        window.open("https://developer.mozilla.org/en-US/search?q=" + q, "_blank");
      }));
    }

    /* ── Navigation ── */
    menu.appendChild(mkSep());

    menu.appendChild(mkItem("⬆", "Go to top", "", function() {
      srcEditorEl.scrollTop = 0;
    }));

    menu.appendChild(mkItem("⬇", "Go to bottom", "", function() {
      srcEditorEl.scrollTop = srcEditorEl.scrollHeight;
    }));

    menu.appendChild(mkItem("🔢", "Go to line…", "", function() {
      var n = prompt("Go to line:", "");
      if (!n) return;
      const line = Number(n);
      if (!Number.isInteger(line) || line < 1 || line > (_srcView?.lines.length || 0)) toast("Enter a line number in this file");
      else gotoSrcLine(line - 1);
    }));

    /* ── Pretty print ── */
    menu.appendChild(mkSep());

    menu.appendChild(mkItem(
      ST.srcPrettyPrint ? "✓" : " ",
      "Pretty print { }",
      "",
      togglePretty
    ));

    menu.appendChild(mkItem("💾", "Download file", "", function() {
      if (!ST.srcActiveTab) return;
      var txt = ST.srcCache[ST.srcActiveTab.url] || "";
      dlText(ST.srcActiveTab.name || "source.js", txt);
    }));

    placeContextMenu(menu, x, y);

    /* Close on outside click or Escape */
    onOutsideClick(menu, closeMenu);
  }

  function renderBreakpoints() {
    bpBody.textContent = "";
    let total = 0;
    ST.srcBreakpoints.forEach((lines, url) => {
      const fname = url.split("/").pop() || url;
      lines.forEach(line => {
        total++;
        const item = el("div","mdt-dbg-bp-item");
        const cb = el("button","mdt-dbg-bp-cb checked"); item.appendChild(cb);
        cb.setAttribute("aria-label", "Remove bookmark from line " + line);
        const lbl = el("div","mdt-dbg-bp-label"); lbl.textContent = fname; lbl.title=url; item.appendChild(lbl);
        const loc = sp("mdt-dbg-bp-loc", ":"+line); item.appendChild(loc);
        cb.addEventListener("click", e => { e.stopPropagation(); toggleBreakpoint(url, line, _srcView?.url === url ? _srcView.rows.get(line - 1) : null); });
        item.addEventListener("click", () => openSourceAt(url, line));
        bpBody.appendChild(item);
      });
    });
    if (!total) {
      const e=el("div","mdt-dbg-empty"); e.textContent="No line bookmarks"; bpBody.appendChild(e);
    }
  }

  /* Beautify functions live in beautify.js (injected before this script).
     Aliased here for readability — the module is pure, with no shared state. */
  const _BTY = modules.MDT_BEAUTIFY || {};
  const highlightJS   = _BTY.highlightJS   || function () {};
  const highlightCSS  = _BTY.highlightCSS  || function () {};
  const highlightHTML = _BTY.highlightHTML || function () {};
  const prettifyJS    = _BTY.prettifyJS    || function (s) { return s; };
  const prettifyCSS   = _BTY.prettifyCSS   || function (s) { return s; };
  const prettifyHTML  = _BTY.prettifyHTML  || function (s) { return s; };

  /* ═══════════════════════════════════════════════════════════
     PERFORMANCE
  ═══════════════════════════════════════════════════════════ */
  let _fraf = null;
  function renderPerf() {
    if (_fraf != null) cancelAnimationFrame(_fraf);
    _fraf = null;
    perfScroll.replaceChildren();
    const card = title => {
      const box = el("div", "mdt-pcard"), head = el("h4");
      head.textContent = title;
      box.append(head);
      perfScroll.append(box);
      return box;
    };
    function row(box, title, text = "—") {
      const line = el("div", "mdt-pmrow"), value = sp("mdt-pmv", text);
      line.append(sp("mdt-pmk", title), value);
      box.append(line);
      return value;
    }
    function ms(value) { return value == null ? "—" : value.toFixed(1) + " ms"; }
    function delta(timing, start, end) {
      const from = start === "startTime" ? timing.startTime : timing[start];
      const to = timing[end];
      return to > 0 && Number.isFinite(from) && to >= from && (from > 0 || start === "startTime") ? to - from : null;
    }
    const timeline = card("Observed performance timeline");
    timeline.classList.add("glow-observed-timeline");
    const timelineKind = el("select");
    timelineKind.setAttribute("aria-label", "Timeline track");
    for (const [key, name] of [["all", "All observed tracks"], ["resource", "Resources"], ["longtask", "Long tasks"],
      ["layout-shift", "Layout shifts"], ["paint", "Paint and navigation"], ["event", "Interaction timing"]]) {
      timelineKind.append(new Option(name, key));
    }
    const timelineNote = sp("mdt-net-note");
    const timelineList = el("div", "glow-timeline-list");
    timeline.append(timelineKind, timelineNote, timelineList);
    let latestTimeline = "";
    const timing = (type, name, start, duration = 0) => ({ type, name, start, duration });
    function renderTimeline(data) {
      const observed = modules.vitals.timeline();
      const kind = timelineKind.value;
      const revision = [kind, observed.revision, networkRevision, data.domContentLoaded, data.load].join("/");
      if (revision === latestTimeline) return;
      latestTimeline = revision;
      const resources = ST.net.filter(item => !item.historical && Number.isFinite(item.t0) && item.dur != null).slice(-60);
      const retainedTimeline = [
        ...observed.entries,
        ...resources.map(item => timing("resource", new URL(networkDisplay(item).url).pathname.split("/").pop() || item.type,
          item.t0 - performance.timeOrigin, item.dur)),
        ...(data.domContentLoaded == null ? [] : [timing("paint", "DOMContentLoaded", data.domContentLoaded)]),
        ...(data.load == null ? [] : [timing("paint", "Window load", data.load)]),
      ].filter(item => item.start >= 0 && (kind === "all" || item.type === kind || kind === "paint" && item.type === "largest-contentful-paint"))
        .sort((a, b) => a.start - b.start).slice(-60);
      const capabilities = glowRuntime.configure();
      const unavailable = ["longtask", "layout-shift", "event"].includes(kind) && !capabilities.performanceEntries.includes(kind);
      timelineNote.textContent = unavailable ? "This browser does not expose this Performance Timeline track." :
        retainedTimeline.length ? "Page-observed entries · latest " + retainedTimeline.length + " · durations do not represent CPU stacks." :
          "No entries observed on this track.";
      const start = retainedTimeline[0]?.start || 0;
      const end = retainedTimeline.reduce((max, item) => Math.max(max, item.start + item.duration), start + 1);
      timelineList.replaceChildren(...retainedTimeline.map(item => {
        const entry = el("div", "glow-timeline-row");
        const label = sp("", item.name);
        label.title = item.type + " · " + item.name + " · " + ms(item.start) + " start · " + ms(item.duration);
        const track = sp("glow-timeline-track");
        const bar = el("i");
        bar.style.marginLeft = ((item.start - start) * 100 / (end - start)) + "%";
        bar.style.width = Math.max(.5, item.duration * 100 / (end - start)) + "%";
        track.append(bar);
        entry.append(label, track);
        if (item.node instanceof Element) entry.append(actionRefresh("Reveal element", () => {
          switchTab("elements"); renderDom(document.documentElement, item.node); selectDomNode(item.node);
        }));
        return entry;
      }));
    }
    timelineKind.addEventListener("change", () => renderTimeline(modules.vitals.read()));

    const frames = card("Frame Rate");
    const fps = sp("mdt-fps-big", "— FPS");
    const frameTime = sp("mdt-pmk", " ");
    frames.append(fps, frameTime);

    const navigation = card("Navigation Timing");
    const definitions = [
      ["DNS", "domainLookupStart", "domainLookupEnd"], ["TCP", "connectStart", "connectEnd"],
      ["TTFB", "requestStart", "responseStart"], ["Response", "responseStart", "responseEnd"],
      ["DOM processing", "domInteractive", "domComplete"], ["DOM interactive", "startTime", "domInteractive"],
      ["DOMContentLoaded", "startTime", "domContentLoadedEventEnd"], ["Load", "startTime", "loadEventEnd"],
    ];
    const measurements = definitions.map(([label, start, end]) => ({ start, end, value: row(navigation, label) }));
    const vitals = card("Core Web Vitals");
    const metrics = [
      ["fcp", "First Contentful Paint", 1800, 3000], ["lcp", "Largest Contentful Paint", 2500, 4000],
      ["inp", "Interaction to Next Paint (observed)", 200, 500], ["cls", "Cumulative Layout Shift", 0.1, 0.25],
    ].map(([key, label, low, high]) => ({ key, low, high, value: row(vitals, label) }));
    if (performance.memory) {
      const heap = card("JS Heap");
      for (const [name, value] of Object.entries({
        Used: performance.memory.usedJSHeapSize, Allocated: performance.memory.totalJSHeapSize, Limit: performance.memory.jsHeapSizeLimit,
      })) row(heap, name, fmtBytes(value));
    }
    const resources = card("Resources");
    const resourceRows = el("div");
    resources.append(resourceRows);
    perfScroll.append(timeline);
    let previousRevision = -1;
    function resourceSummary() {
      if (previousRevision === networkRevision) return;
      previousRevision = networkRevision;
      resourceRows.replaceChildren();
      const byType = new Map();
      const captured = ST.net.filter(entry => !entry.historical);
      for (const { type, size } of captured) {
        if (!byType.has(type)) byType.set(type, { total: 0, known: 0, bytes: 0 });
        const stats = byType.get(type);
        stats.total++;
        if (size != null) { stats.known++; stats.bytes += size; }
      }
      if (!captured.length) row(resourceRows, "No resources observed");
      for (const [type, stats] of [...byType].sort(([, a], [, b]) => b.bytes - a.bytes)) {
        row(resourceRows, type + " ×" + stats.total, fmtBytes(stats.known ? stats.bytes : null) +
          (stats.known && stats.known !== stats.total ? " (partial)" : ""));
      }
      const slow = captured.filter(entry => entry.dur != null).sort((a, b) => b.dur - a.dur).slice(0, 5);
      if (slow.length) resourceRows.append(sp("mdt-dsec", "Slowest requests"));
      for (const entry of slow) {
        const { url } = networkDisplay(entry);
        const target = new URL(url);
        const value = row(resourceRows, target.pathname.split("/").pop() || target.hostname, ms(entry.dur));
        value.title = url;
      }
    }
    function updateMeasurements() {
      const t = performance.getEntriesByType("navigation")[0];
      if (t) for (const item of measurements) item.value.textContent = ms(delta(t, item.start, item.end));
      const data = modules.vitals.read();
      renderTimeline(data);
      for (const { key, low, high, value } of metrics) {
        const number = data[key];
        value.textContent = key === "cls" && number != null ? number.toFixed(3) : ms(number);
        value.style.color = number == null ? "var(--dim)" :
          number <= low ? "var(--grn)" : number > high ? "var(--red)" : "var(--yel)";
      }
      resourceSummary();
    }
    updateMeasurements();
    if (!visible || document.hidden) return;
    let previous = 0, sampleAt = 0, measurementsAt = 0, count = 0, total = 0;
    function tick(at) {
      if (!visible || !panelShown("perf") || document.hidden) { _fraf = null; return; }
      if (previous && at - previous < 500) { count++; total += at - previous; }
      previous = at;
      if (at - sampleAt >= 250 && count) {
        fps.textContent = Math.round(count * 1000 / total) + " FPS";
        frameTime.textContent = "  " + (total / count).toFixed(1) + " ms/frame";
        count = total = 0;
        sampleAt = at;
      }
      if (at - measurementsAt >= 850) { updateMeasurements(); measurementsAt = at; }
      _fraf = requestAnimationFrame(tick);
    }
    _fraf = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && visible && panelShown("perf")) renderPerf();
  });

  /* ═══════════════════════════════════════════════════════════
     APPLICATION PANEL
  ═══════════════════════════════════════════════════════════ */

  /* ── Nav tree definition ── */
  var APP_NAV = [
    { section:"Application", items:[
      { id:"manifest",  label:"Manifest",         icon:"📋" },
      { id:"sw",        label:"Service Workers",  icon:"⚙" },
    ]},
    { section:"Storage", items:[
      { id:"local",     label:"Local storage",    icon:"🗄", expandable:true },
      { id:"session",   label:"Session storage",  icon:"🗄", expandable:true },
      { id:"indexeddb", label:"IndexedDB",         icon:"🗃", expandable:true },
      { id:"cookies",   label:"Cookies",           icon:"🍪", expandable:true },
      { id:"cache",     label:"Cache storage",    icon:"📦", expandable:true },
      { id:"shared",    label:"Shared storage",   icon:"🔗" },
      { id:"quota",     label:"Storage quota",    icon:"▤" },
    ]},
    { section:"Background Services", items:[
      { id:"bgfetch",   label:"Background Fetch", icon:"📥" },
      { id:"bgsync",    label:"Background Sync",  icon:"🔄" },
    ]},
  ];

  function renderStorage() {
    /* Build left nav */
    if (!appCurrentSection) appCurrentSection = "local";
    appNav.textContent = "";
    APP_NAV.forEach(function(sec) {
      var hdr = el("div","mdt-app-section-hdr"); hdr.textContent = sec.section; appNav.appendChild(hdr);
      sec.items.forEach(function(item) {
        var navItem = el("div","mdt-app-nav-item"+(appCurrentSection===item.id?" sel":""));
        navItem.dataset.section = item.id; navItem.setAttribute("aria-label", item.label);
        var icon = el("span","nav-icon"); icon.textContent = item.icon; navItem.appendChild(icon);
        navItem.appendChild(tx(" "+item.label));
        navItem.addEventListener("click",function(){
          appCurrentSection = item.id;
          appNav.querySelectorAll(".mdt-app-nav-item").forEach(function(n){n.classList.remove("sel");});
          navItem.classList.add("sel");
          loadAppSection(item.id);
          /* Mobile: close nav after selection */
          if (IS_MOBILE) setStorageNavigator(false);
        });
        appNav.appendChild(navItem);
        /* Expandable: add sub-items */
        if (item.expandable) {
          var sub = el("div","mdt-app-nav-item sub"+(appCurrentSection===item.id+"-sub"?" sel":""));
          sub.style.paddingLeft="32px"; sub.style.fontSize="10px";
          sub.textContent = location.hostname || "localhost";
          sub.addEventListener("click",function(e){
            e.stopPropagation();
            appCurrentSection = item.id; navItem.click();
          });
          appNav.appendChild(sub);
        }
      });
    });

    loadAppSection(appCurrentSection);
  }

  let appRevision = 0;
  let appClearing = false;
  let appManifestRequest;
  let idbSelection = 0;
  function loadAppSection(id) {
    appManifestRequest?.abort();
    appManifestRequest = null;
    const revision = ++appRevision;
    idbSelection++;
    appTableWrap.replaceChildren();
    appPreview.replaceChildren();
    appPreview.classList.add("hidden");
    appFilter.value = "";
    appCurrentRows = [];
    appSelRow = null;
    const canClear = ["local", "session", "cookies"].includes(id) || id === "cache" && Boolean(window.caches);
    appClearBtn.disabled = !canClear || appClearing;
    appClearBtn.title = canClear ? "Clear this storage section" : "This section has no page-accessible clear operation";
    try {
      switch (id) {
        case "local": loadKeyValueStore("localStorage", localStorage); break;
        case "session": loadKeyValueStore("sessionStorage", sessionStorage); break;
        case "cookies": loadCookiesTable(); break;
        case "indexeddb": void loadIndexedDB(revision); break;
        case "cache": void loadCacheStorage(revision); break;
        case "manifest": void loadManifest(revision); break;
        case "quota": void loadStorageQuota(revision); break;
        case "sw": void loadServiceWorkers(revision); break;
        case "bgfetch": case "bgsync": void loadBackgroundServices(id, revision); break;
        case "shared":
          showEmptyState("Shared Storage|Safari does not expose a page API to enumerate keys and values.", "🔒");
          break;
      }
    } catch (error) { showEmptyState("Storage unavailable|" + error.message, "⚠"); }
  }
  async function loadStorageQuota(revision) {
    if (!glowRuntime.configure().storageEstimate) {
      showEmptyState("Storage quota|The browser does not expose Navigator Storage estimates here.", "▤");
      return;
    }
    try {
      const estimate = await navigator.storage.estimate();
      let persisted;
      try { persisted = await navigator.storage.persisted?.(); } catch { /* Optional indicator. */ }
      if (appRevision !== revision) return;
      const facts = [
        ["Origin", location.origin], ["Estimated usage", fmtBytes(estimate.usage)],
        ["Estimated quota", fmtBytes(estimate.quota)], ["Persistent storage", typeof persisted === "boolean" ? (persisted ? "Granted" : "Not granted") : "Unavailable"],
      ];
      for (const [name, bytes] of Object.entries(estimate.usageDetails || {})) facts.push([name, fmtBytes(bytes)]);
      for (const [name, value] of facts) {
        const row = el("div", "mdt-drow");
        row.append(sp("mdt-dk", name), sp("mdt-dv", value));
        appTableWrap.append(row);
      }
    } catch (error) { appProblem(revision, "Storage quota unavailable", error); }
  }
  function appProblem(revision, label, error) {
    if (revision === appRevision) showEmptyState(label + "|" + error.message, "⚠");
  }
  function saveStorage(action) {
    try { action(); loadAppSection(appCurrentSection); }
    catch (error) {
      toast("Could not change storage: " + error.message);
      loadAppSection(appCurrentSection);
    }
  }

  /* ── Editable key/value table (localStorage / sessionStorage) ── */
  function showPreview(text) {
    appPreview.classList.remove("hidden");
    appPreview.textContent = "";
    let parsed, ok = false;
    try { parsed = JSON.parse(text); ok = typeof parsed === "object" && parsed !== null; } catch (e) {}
    if (ok && INS) appPreview.appendChild(INS.render(parsed, { expanded: true }));
    else appPreview.textContent = text == null ? "(null)" : String(text);
  }
  function inlineEdit(td, value, onCommit) {
    if (td.querySelector("input,textarea")) return;
    const multi = String(value).length > 60 || String(value).indexOf("\n") >= 0;
    const inp = el(multi ? "textarea" : "input", "mdt-app-edit");
    inp.value = value == null ? "" : String(value);
    td.textContent = ""; td.appendChild(inp); inp.focus(); inp.select();
    let done = false;
    const finish = function (save) {
      if (done) return; done = true;
      if (save && inp.value !== String(value)) onCommit(inp.value); else loadAppSection(appCurrentSection);
    };
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (!multi || e.ctrlKey || e.metaKey)) { e.preventDefault(); finish(true); }
      if (e.key === "Escape") { e.preventDefault(); finish(false); }
    });
    inp.addEventListener("blur", function () { finish(true); });
  }
  function isGlowStorageKey(store, key) {
    return key.startsWith("glow:");
  }
  function loadKeyValueStore(name, store) {
    const rows = [];
    for (let i = 0; i < store.length; i++) {
      const key = store.key(i);
      if (key == null || isGlowStorageKey(store, key)) continue;
      rows.push({ key, val: store.getItem(key) });
    }
    rows.sort(function (a, b) { return a.key.localeCompare(b.key); });
    appCurrentRows = rows.map(function (r) { return [r.key, r.val]; });
    const table = el("table", "mdt-app-table");
    const hr = el("tr"); ["Key", "Value", ""].forEach(function (h) { const th = el("th"); th.textContent = h; hr.appendChild(th); });
    const thead = el("thead"); thead.appendChild(hr); table.appendChild(thead);
    const tbody = el("tbody");
    rows.forEach(function (r) {
      const tr = el("tr");
      const tk = el("td"); tk.textContent = r.key; tk.title = "Double-click to rename";
      const tv = el("td"); tv.textContent = SET.maskCredentials ? credentialField(r.key) ? maskedValue : maskText(r.val) : r.val; tv.title = "Double-click or hold to edit";
      const td = el("td"); const del = el("button", "mdt-app-tbtn danger"); del.textContent = "✕"; del.title = "Delete";
      del.addEventListener("click", e => { e.stopPropagation(); saveStorage(() => store.removeItem(r.key)); });
      td.appendChild(del);
      tr.appendChild(tk); tr.appendChild(tv); tr.appendChild(td);
      tr.addEventListener("click", function () { tbody.querySelectorAll("tr").forEach(function (x) { x.classList.remove("sel"); }); tr.classList.add("sel"); showPreview(tv.textContent); });
      const rename = () => inlineEdit(tk, r.key, key => saveStorage(() => {
        if (isGlowStorageKey(store, key)) throw new Error("This name is reserved for Glow.");
        if (key === r.key) return;
        if (store.getItem(key) != null && !confirm("Replace the existing value for “" + key + "”?")) return;
        store.setItem(key, r.val ?? "");
        store.removeItem(r.key);
      }));
      const edit = () => inlineEdit(tv, r.val, value => saveStorage(() => store.setItem(r.key, value)));
      for (const [cell, action] of [[tk, rename], [tv, edit]]) {
        cell.tabIndex = 0;
        cell.addEventListener("dblclick", action);
        cell.addEventListener("keydown", event => {
          if (event.currentTarget === event.target && event.key === "Enter") { event.preventDefault(); action(); }
        });
        longPressEdit(cell, action);
      }
      tbody.appendChild(tr);
    });
    // add row
    const add = el("tr", "mdt-app-addrow");
    const ak = el("td"), av = el("td"), ab = el("td");
    const ki = el("input", "mdt-app-edit"); ki.placeholder = "new key";
    const vi = el("input", "mdt-app-edit"); vi.placeholder = "value"; vi.setAttribute("aria-label", "Storage value");
    const ok = el("button", "mdt-app-tbtn"); ok.textContent = "+"; ok.title = "Add";
    const doAdd = () => saveStorage(() => {
      if (isGlowStorageKey(store, ki.value)) throw new Error("This name is reserved for Glow.");
      if (store.getItem(ki.value) != null && !confirm("Replace the existing value for “" + ki.value + "”?")) return;
      store.setItem(ki.value, vi.value);
    });
    ok.addEventListener("click", doAdd);
    vi.addEventListener("keydown", function (e) { if (e.key === "Enter") doAdd(); });
    ki.addEventListener("keydown", function (e) { if (e.key === "Enter") vi.focus(); });
    ak.appendChild(ki); av.appendChild(vi); ab.appendChild(ok);
    add.appendChild(ak); add.appendChild(av); add.appendChild(ab);
    tbody.appendChild(add);
    table.appendChild(tbody);
    appTableWrap.appendChild(table);
    const hint = el("div", "mdt-app-hint"); hint.textContent = rows.length + " item(s) · double-click (long-press on mobile) a cell to edit · values are written to the page's " + name;
    appTableWrap.appendChild(hint);
  }
  function longPressEdit(node, fn) {
    onLongPress(node, event => event.target.closest("input,textarea") ? null : node, fn);
  }

  function visibleCookies() {
    return document.cookie.split(";").map(entry => entry.trim()).filter(Boolean).map(entry => {
      const eq = entry.indexOf("=");
      return { name: eq < 0 ? entry : entry.slice(0, eq), val: eq < 0 ? "" : entry.slice(eq + 1) };
    });
  }
  function deleteVisibleCookie(name) {
    const dirs = location.pathname.split("/").filter(Boolean);
    const paths = new Set(["/"]);
    let path = "";
    for (const dir of dirs) { path += "/" + dir; paths.add(path); paths.add(path + "/"); }
    const labels = location.hostname.split(".");
    const domains = ["", ...labels.slice(0, -1).map((_, index) => "; domain=" + labels.slice(index).join("."))];
    const secure = location.protocol === "https:" ? "; Secure" : "";
    for (const domain of domains) for (const path of paths) {
      document.cookie = name + "=; Max-Age=0; path=" + path + domain + secure;
    }
  }

  /* ── Cookies exposed through document.cookie ── */
  function loadCookiesTable() {
    const rows = visibleCookies();
    appCurrentRows = rows.map(function (r) { return [r.name, r.val]; });
    const table = el("table", "mdt-app-table");
    const hr = el("tr"); ["Name", "Value", "Size", ""].forEach(function (h) { const th = el("th"); th.textContent = h; hr.appendChild(th); });
    const thead = el("thead"); thead.appendChild(hr); table.appendChild(thead);
    const tbody = el("tbody");
    const setCookie = function (n, v) {
      if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(n) || /[;\r\n\x00-\x1f]/.test(v)) {
        throw new Error("Cookie names must be valid tokens and values cannot contain semicolons or control characters.");
      }
      document.cookie = n + "=" + v + "; path=/";
      if (!document.cookie.split(";").some(value => value.trim() === n + "=" + v)) {
        throw new Error("Safari did not make the new cookie visible on this page.");
      }
    };
    rows.forEach(function (r) {
      const tr = el("tr");
      const tn = el("td"); tn.textContent = r.name;
      const tv = el("td"); tv.textContent = SET.maskCredentials ? maskedValue : r.val; tv.title = "Double-click to edit";
      const ts2 = el("td"); ts2.textContent = (r.name.length + r.val.length) + " B";
      const td = el("td"); const del = el("button", "mdt-app-tbtn danger"); del.textContent = "✕";
      del.title = "Delete visible cookie " + r.name;
      del.addEventListener("click", function (e) { e.stopPropagation(); saveStorage(() => {
        deleteVisibleCookie(r.name);
        if (visibleCookies().some(cookie => cookie.name === r.name)) throw new Error("Safari still exposes this cookie after deletion.");
      }); });
      td.appendChild(del);
      tr.appendChild(tn); tr.appendChild(tv); tr.appendChild(ts2); tr.appendChild(td);
      tr.addEventListener("click", function () { tbody.querySelectorAll("tr").forEach(function (x) { x.classList.remove("sel"); }); tr.classList.add("sel"); let dec = r.val; try { dec = decodeURIComponent(r.val); } catch (e) {} showPreview(SET.maskCredentials ? maskedValue : dec); });
      const edit = () => inlineEdit(tv, r.val, value => saveStorage(() => setCookie(r.name, value)));
      tv.addEventListener("dblclick", edit); longPressEdit(tv, edit);
      tbody.appendChild(tr);
    });
    const add = el("tr", "mdt-app-addrow");
    const ki = el("input", "mdt-app-edit"); ki.placeholder = "name";
    const vi = el("input", "mdt-app-edit"); vi.placeholder = "value";
    const ok = el("button", "mdt-app-tbtn"); ok.textContent = "+";
    const doAdd = () => { if (ki.value) saveStorage(() => setCookie(ki.value, vi.value)); };
    ok.addEventListener("click", doAdd); vi.addEventListener("keydown", function (e) { if (e.key === "Enter") doAdd(); });
    [ki, vi].forEach(function (i) { const c = el("td"); c.appendChild(i); add.appendChild(c); });
    add.appendChild(el("td")); const c3 = el("td"); c3.appendChild(ok); add.appendChild(c3);
    tbody.appendChild(add);
    table.appendChild(tbody);
    appTableWrap.appendChild(table);
    const hint = el("div", "mdt-app-hint"); hint.textContent = rows.length + " cookie(s) visible to the page. Safari keeps HttpOnly cookies and wire Cookie/Set-Cookie headers private from page scripts.";
    appTableWrap.appendChild(hint);
  }

  /* ── IndexedDB: databases → object stores → records ── */
  function openExistingDB(name) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(name);
      request.onupgradeneeded = () => request.transaction.abort();
      request.onerror = () => reject(request.error || new Error("Could not open the database."));
      let blocked = false;
      request.onblocked = () => { blocked = true; reject(new Error("Another tab is blocking this database.")); };
      request.onsuccess = () => {
        if (blocked) request.result.close();
        else resolve(request.result);
      };
    });
  }
  async function loadIndexedDB(revision) {
    try {
      if (typeof window.indexedDB?.databases !== "function") {
        if (revision === appRevision) showEmptyState("IndexedDB names unavailable|Safari does not expose database enumeration in this context.", "🗃");
        return;
      }
      const databases = await indexedDB.databases();
      if (revision !== appRevision) return;
      if (!databases.length) { showEmptyState("No IndexedDB databases", "🗃"); return; }
      for (const { name, version } of databases) {
        if (revision !== appRevision || typeof name !== "string") continue;
        const box = el("div", "mdt-idb-db");
        const stores = el("div");
        box.append(sp("mdt-dsec", name + (version == null ? "" : " · v" + version)), stores);
        appTableWrap.append(box);
        stores.textContent = "Opening…";
        try {
          const database = await openExistingDB(name);
          const names = Array.from(database.objectStoreNames);
          database.close();
          if (revision !== appRevision) return;
          stores.replaceChildren();
          for (const storeName of names) {
            const button = el("button", "mdt-chip");
            button.textContent = storeName;
            button.addEventListener("click", () => void showIdbStore(name, storeName, revision));
            stores.append(button);
          }
          if (!names.length) stores.textContent = "No object stores";
        } catch (error) { if (revision === appRevision) stores.textContent = error.message; }
      }
    } catch (error) { appProblem(revision, "IndexedDB unavailable", error); }
  }

  async function showIdbStore(name, storeName, revision) {
    const selection = ++idbSelection;
    const active = () => revision === appRevision && selection === idbSelection;
    appPreview.classList.remove("hidden");
    appPreview.textContent = "Loading " + storeName + "…";
    let database;
    try {
      database = await openExistingDB(name);
      if (!active()) return;
      const tx = database.transaction(storeName, "readonly");
      const store = tx.objectStore(storeName);
      const records = [];
      const limit = 200;
      const rows = await new Promise((resolve, reject) => {
        const request = store.openCursor();
        tx.onabort = () => reject(tx.error || new Error("Read cancelled."));
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const cursor = request.result;
          if (!active() || !cursor || records.length >= limit) {
            resolve({ records, more: Boolean(cursor) });
            return;
          }
          records.push({ key: cursor.key, value: cursor.value });
          cursor.continue();
        };
      });
      if (!active()) return;
      const frag = document.createDocumentFragment();
      frag.append(sp("mdt-dsec", storeName + " · " + (rows.more ? "first " : "") + rows.records.length + " records"));
      for (const rec of rows.records) {
        const element = el("div", "mdt-idb-rec");
        element.append(sp("mdt-i-key", (INS ? INS.summary(rec.key, 1) : String(rec.key)) + ": "));
        element.append(INS ? INS.render(rec.value, {}) : document.createTextNode(String(rec.value)));
        frag.append(element);
      }
      appPreview.replaceChildren(frag);
    } catch (error) { if (active()) appPreview.textContent = error.message; }
    finally { database?.close(); }
  }

  async function loadCacheStorage(revision) {
    try {
      if (!window.caches) { showEmptyState("Cache Storage unavailable", "📦"); return; }
      const names = await caches.keys();
      if (revision !== appRevision) return;
      if (!names.length) { showEmptyState("No caches found", "📦"); return; }
      const tasks = names.map(async name => {
        const requests = await (await caches.open(name)).keys();
        return [name, String(requests.length), "—", { name, requests }];
      });
      const results = await Promise.allSettled(tasks);
      if (revision !== appRevision) return;
      const rows = results.map((result, index) => result.status === "fulfilled" ? result.value :
        [names[index], "Unavailable", "—", { name: names[index], error: result.reason.message }]);
      buildTable(["Cache Name", "Entries", "Size"], rows, (_, meta) => {
        appPreview.classList.remove("hidden");
        const list = meta.requests || [];
        appPreview.textContent = meta.error || "Cache: " + meta.name + "\nEntries: " + list.length + "\n" +
          list.slice(0, 60).map(request => SET.maskCredentials ? maskURL(request.url) : request.url).join("\n") +
          (list.length > 60 ? "\nShowing the first 60 URLs." : "");
      });
    } catch (error) { appProblem(revision, "Cache Storage unavailable", error); }
  }

  async function loadManifest(revision) {
    const link = document.querySelector('link[rel~="manifest"][href]');
    if (!link) { showEmptyState("No manifest linked from this page", "📋"); return; }
    const request = new AbortController();
    appManifestRequest = request;
    try {
      const response = await modules.network.fetch(link.href, {
        credentials: link.crossOrigin === "use-credentials" && new URL(link.href).origin === location.origin ? "include" : "omit",
        signal: request.signal,
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const manifest = await response.json();
      if (revision !== appRevision) return;
      if (manifest == null || typeof manifest !== "object") throw new Error("Manifest JSON must be an object.");
      const rows = Object.entries(manifest).map(([name, value]) => [
        name, JSON.stringify(value), { name, value },
      ]);
      buildTable(["Property", "Value"], rows, (_, item) => showPreview(JSON.stringify(item.value, null, 2)));
    } catch (error) { if (!request.signal.aborted) appProblem(revision, "Could not load manifest", error); }
  }

  async function loadServiceWorkers(revision) {
    try {
      if (!navigator.serviceWorker) { showEmptyState("Service Workers unavailable", "⚙"); return; }
      const registrations = await navigator.serviceWorker.getRegistrations();
      if (revision !== appRevision) return;
      if (!registrations.length) { showEmptyState("No Service Workers registered", "⚙"); return; }
      const showURL = url => SET.maskCredentials ? maskURL(url) : url;
      const rows = registrations.flatMap(registration => {
        const workers = ["installing", "waiting", "active"].map(role => ({ role, worker: registration[role] })).filter(item => item.worker);
        if (!workers.length) workers.push({ role: "registration", worker: null });
        return workers.map(({ role, worker }) => [
          showURL(registration.scope), worker?.state || "—", showURL(worker?.scriptURL) || "—", { role, registration, worker },
        ]);
      });
      buildTable(["Scope", "State", "Script URL"], rows, (_, { role, registration, worker }) => {
        appPreview.classList.remove("hidden");
        appPreview.textContent = "Scope: " + showURL(registration.scope) + "\nRole: " + role +
          "\nState: " + (worker?.state || "—") + "\nScript: " + (showURL(worker?.scriptURL) || "—");
      });
    } catch (error) { appProblem(revision, "Service Workers unavailable", error); }
  }

  async function loadBackgroundServices(id, revision) {
    const label = id === "bgfetch" ? "Background Fetch" : "Background Sync";
    try {
      if (!navigator.serviceWorker || typeof window.ServiceWorkerRegistration !== "function") {
        showEmptyState(label + " unavailable|Service Worker registrations are not exposed in this context.", "🔒");
        return;
      }
      const proto = ServiceWorkerRegistration.prototype;
      const property = id === "bgfetch" ? "backgroundFetch" : "sync";
      if (!(property in proto) && !(id === "bgsync" && "periodicSync" in proto)) {
        showEmptyState(label + " unavailable|Safari does not expose this registration API.", "🔒");
        return;
      }
      const registrations = await navigator.serviceWorker.getRegistrations();
      const values = await Promise.all(registrations.map(async registration => {
        const groups = id === "bgfetch" ? [["Fetch", await registration.backgroundFetch?.getIds?.()]] :
          [["One-off", await registration.sync?.getTags?.()], ["Periodic", await registration.periodicSync?.getTags?.()]];
        return groups.flatMap(([name, entries]) => (entries || []).map(value =>
          [value, name, registration.scope, { value, name, scope: registration.scope }]));
      }));
      if (revision !== appRevision) return;
      const rows = values.flat();
      if (!rows.length) { showEmptyState("No " + label + " registrations", "📭"); return; }
      buildTable(["Registration", "Kind", "Scope"], rows, (_, item) => showPreview(JSON.stringify(item, null, 2)));
    } catch (error) { appProblem(revision, label + " unavailable", error); }
  }

  /* ── Generic table builder ── */
  function buildTable(cols, rows, onSelect, onDelete) {
    var table = el("table","mdt-app-table");
    /* Header */
    var thead = el("thead"); var hrow = el("tr");
    cols.forEach(function(c){ var th=el("th"); th.textContent=c; hrow.appendChild(th); });
    /* Delete col header */
    var delTh = el("th"); delTh.textContent=""; delTh.style.width="24px"; hrow.appendChild(delTh);
    thead.appendChild(hrow); table.appendChild(thead);
    /* Body */
    var tbody = el("tbody");
    rows.forEach(function(row) {
      var meta = row[row.length-1]; // last element is metadata object
      var tr = el("tr");
      row.slice(0,-1).forEach(function(cell) {
        var td = el("td"); td.textContent = cell; td.title = String(cell); tr.appendChild(td);
      });
      /* Delete button cell */
      var delTd = el("td");
      var delBtn = el("button","mdt-app-tbtn danger");
      delBtn.textContent="✕"; delBtn.style.cssText="padding:1px 4px;font-size:10px;";
      delBtn.title = "Delete";
      /* 3.x called onSelect() here while building, which opened the preview
         of the last row by itself. Deletion is now an explicit callback. */
      if (typeof onDelete === "function") {
        delBtn.addEventListener("click",function(e){ e.stopPropagation(); onDelete(meta); });
      } else {
        delBtn.style.display="none";
      }
      delTd.appendChild(delBtn); tr.appendChild(delTd);
      /* Row click */
      tr.addEventListener("click", function() {
        tbody.querySelectorAll("tr").forEach(function(r){r.classList.remove("sel");});
        tr.classList.add("sel"); appSelRow=row;
        onSelect(tr, meta);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    appTableWrap.appendChild(table);
  }

  /* ── Empty state ── */
  function showEmptyState(msg, icon) {
    appTableWrap.textContent = "";
    var wrap = el("div","mdt-app-empty");
    var ic = el("div","mdt-app-empty-icon"); ic.textContent = icon||"📭"; wrap.appendChild(ic);
    var msgs = msg.split("|");
    var title = el("div","mdt-app-empty-title"); title.textContent = msgs[0]; wrap.appendChild(title);
    if (msgs[1]) { var sub=el("div","mdt-app-empty-sub"); sub.textContent=msgs[1]; wrap.appendChild(sub); }
    appTableWrap.appendChild(wrap);
  }

  /* ── Filter table rows ── */
  function appFilterTable(q) {
    if (!appTableWrap) return;
    var trs = appTableWrap.querySelectorAll("tbody tr");
    q = q.toLowerCase();
    trs.forEach(function(tr) {
      tr.style.display = tr.classList.contains("mdt-app-addrow") || !q || tr.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  }

  /* ── Clear current section ── */
  async function appClearCurrent() {
    const id = appCurrentSection;
    const label = { local: "page localStorage", session: "page sessionStorage", cookies: "cookies visible to this page", cache: "Cache Storage" }[id];
    if (!label || appClearBtn.disabled || !confirm("Clear " + label + "?")) return;
    appClearing = appClearBtn.disabled = true;
    try {
      if (id === "local" || id === "session") {
        const store = id === "local" ? localStorage : sessionStorage;
        const keys = Array.from({ length: store.length }, (_, index) => store.key(index));
        for (const key of keys) if (key != null && !isGlowStorageKey(store, key)) store.removeItem(key);
      } else if (id === "cookies") {
        for (const name of new Set(visibleCookies().map(cookie => cookie.name))) deleteVisibleCookie(name);
        if (visibleCookies().length) throw new Error("Some cookies could not be removed.");
      } else {
        const keys = await caches.keys();
        await Promise.all(keys.map(key => caches.delete(key)));
      }
      toast("Cleared " + label);
    } catch (error) {
      toast("Could not completely clear " + label + ": " + error.message);
    } finally {
      appClearing = false;
      loadAppSection(appCurrentSection);
    }
  }

  /* Legacy stubs */
  function mkStoreSec(){} function mkCookies(){} async function mkIDB(){} async function mkCacheAPI(){}

  /* ═══════════════════════════════════════════════════════════
     GUIDE PANEL — Cinematic interactive tutorial
  ═══════════════════════════════════════════════════════════ */
  var guideStep = 0;
  var guidePlaying = false;
  var guideTimer = null;

  var GUIDE_STEPS = [
    { icon:"🛠", title:"Welcome to Glow", subtitle:"Developer tools for Safari on iPhone",
      body:"Glow gives you a full developer toolbox right inside your mobile browser. This guide will walk you through every feature step by step.",
      action:null, tab:null },
    { icon:"📏", title:"Resize the Panel", subtitle:"Drag to make it bigger or smaller",
      body:"Drag the top handle to resize. Tap the square beside minimize to fill the visible page. Tap it again to restore the previous height.",
      highlight:"#mdt-handle", action:null, tab:null },
    { icon:"🏠", title:"Elements — Inspect the DOM", subtitle:"See the full HTML structure",
      body:"The Elements tab shows every HTML element on the page in a collapsible tree. Click ▶ to expand a node. Click any row to select it and see its styles on the right.",
      highlight:null, action:function(){switchTab("elements");renderDom(document.documentElement);}, tab:"elements" },
    { icon:"🎯", title:"Pick Any Element", subtitle:"Click on the page to inspect it",
      body:"Click the cursor icon (←) in the Elements toolbar to activate the inspector. Then tap any element on the page — it highlights blue and jumps to it in the tree. Press Esc to cancel.",
      highlight:null, action:function(){switchTab("elements");startInspect();}, tab:"elements" },
    { icon:"🎨", title:"Edit CSS Live", subtitle:"Click any value in the Styles panel to edit",
      body:"Select an element, then look at the Styles sidebar on the right. Tap any CSS value to edit it. Press Enter to apply — the change happens instantly on the page. Use ↑/↓ to nudge numbers.",
      action:function(){switchTab("elements");}, tab:"elements" },
    { icon:"✏️", title:"Edit HTML", subtitle:"Long-press any row to open the editor",
      body:"Long-press (hold 0.6s on mobile, right-click on desktop) any row in the DOM tree. A menu appears with options: Edit as HTML opens a full editor, or you can add/remove elements directly.",
      action:function(){switchTab("elements");}, tab:"elements" },
    { icon:"⌨️", title:"Console & REPL", subtitle:"Run JavaScript right in the page",
      body:"The Console tab shows all page logs, errors and warnings. The REPL at the bottom lets you type JavaScript and run it in the page context. Try: document.title and press Enter.",
      action:function(){switchTab("console");replEl.focus();}, tab:"console" },
    { icon:"📡", title:"Network Monitor", subtitle:"Inspect requests Safari exposes to the page",
      body:"Tap a request for the available headers, payload, response, preview and timings. Filter with status:404, method:post, domain:… or -text. Copy captured HTTP requests as cURL or fetch(), or export the log as HAR.",
      action:function(){switchTab("network");}, tab:"network" },
    { icon:"📄", title:"Sources — Browse Scripts", subtitle:"View files, bookmark lines and add logpoints",
      body:"Select a file to view the available source with syntax highlighting. Tap a line number to bookmark it. Use { } to pretty-print. The Debugger sidebar offers watch expressions and logpoints.",
      action:function(){switchTab("sources");showSourceNavigator("page");collectSources();}, tab:"sources" },
    { icon:"🗄", title:"Application — Storage & Cookies", subtitle:"Inspect and delete stored data",
      body:"The Application tab shows localStorage, sessionStorage, Cookies, IndexedDB, Cache Storage and Service Workers. Click any row to preview its value.",
      action:function(){switchTab("storage");}, tab:"storage" },
    { icon:"⚡", title:"Performance & Web Vitals", subtitle:"Measure FPS and core metrics",
      body:"The Performance tab shows live FPS, the Core Web Vitals (FCP, LCP, INP, CLS) and Navigation Timing, plus a summary of the resources the page loaded and the slowest requests. Green = good, yellow = needs improvement, red = poor.",
      action:function(){switchTab("perf");}, tab:"perf" },
    { icon:"\ud83d\uddfc", title:"Pharos — page audits", subtitle:"Performance, accessibility, best practices, SEO",
      body:"The Pharos tab audits the page like Lighthouse does: Core Web Vitals scored with Lighthouse's curves, about 50 checks on accessibility (contrast, labels, names, touch targets…), best practices and SEO, each category scored from 0 to 100. Tap a failing element to see it in Elements. Use \u201cReload & analyze\u201d for clean performance numbers, and export the report as HTML or JSON.",
      action:function(){ switchTab(pluginState.pharos ? "pharos" : "console"); }, tab:"pharos" },
    { icon:"\u269b", title:"React, Preact, Vue & Angular", subtitle:"Component trees, props, state, hooks, signals",
      body:"Framework tabs appear by themselves when the page uses React (16\u201319), Preact 10, Vue (2 and 3) or Angular (9+), production builds included. Select a component to see its props, state, hooks, setup/data/computed or inputs/outputs/signals, edit state live with \u270e, and send it to the console as $r / $vm / $ng. Use \u2316 Pick to select a component by tapping the page.",
      action:function(){ switchTab(pluginState.react ? "react" : "console"); }, tab:"react" },
    { icon:"\ud83e\udde0", title:"State — Redux, Zustand, NgRx\u2026", subtitle:"Actions, state, diff, time travel",
      body:"The State tab works with every library that supports Redux DevTools: Redux, Redux Toolkit, Zustand (devtools middleware), NgRx, Jotai and more. See each action, the state after it and what changed, jump back to any earlier state, or dispatch an action by hand. Reload the page once after opening Glow, so the stores can connect.",
      action:function(){ switchTab("state"); }, tab:"state" },
    { icon:"\ud83d\udc1e", title:"Debugging without pausing", subtitle:"Watch, logpoints, CSP",
      body:"Sources › Debugger shows watch expressions, logpoints, listeners, and CSP violations. For breakpoints and stepping on iPhone, use Safari Web Inspector on a Mac.",
      action:function(){ switchTab("sources"); if (ST.srcDbgCollapsed) srcDbgToggle.click(); }, tab:"sources" },
    { icon:"\ud83e\udde9", title:"Plugins", subtitle:"Add your own tabs",
      body:"Every extra tab is a plugin — React and Vue included. Your own web app can add a tab too: window.MobiDevTools.registerPanel({ id, title, render(container, api) {\u2026} }). See PLUGINS.md in the source package for the full API.",
      action:null, tab:null },
    { icon:"📱", title:"Safari on iPhone", subtitle:"Touch-optimized controls",
      body:"Long-press = right-click\nTap handle to resize\nFiles/Debugger buttons toggle sidebars in Sources\nAll inputs have autocorrect off\nFloating shield button reopens panel\nEsc cancels inspect mode",
      action:null, tab:null },
    { icon:"🎉", title:"You're Ready!", subtitle:"Start debugging like a pro",
      body:"You now know everything MobiDevTools can do. Close this guide and start exploring. Open any website, tap your extension icon, and inspect away. Happy debugging!",
      action:null, tab:null }
  ];

  function renderGuide() {
    guideScroll.textContent = "";

    var total = GUIDE_STEPS.length;
    var step = GUIDE_STEPS[guideStep] || GUIDE_STEPS[0];

    /* ── Outer wrapper ── */
    var wrap = el("div", "mdt-guide-stage");
    wrap.style.cssText = "display:flex;flex-direction:column;height:100%;background:var(--bg);";

    /* ── Progress bar ── */
    var progBar = el("div", "mdt-guide-meter");
    progBar.style.cssText = "height:3px;background:var(--bg3);flex-shrink:0;";
    var progFill = el("div", "mdt-guide-meter-fill");
    progFill.style.cssText = "height:100%;background:var(--acc);transition:width .4s ease;width:"+(Math.round((guideStep+1)/total*100))+"%";
    progBar.appendChild(progFill); wrap.appendChild(progBar);

    /* ── Step counter ── */
    var counter = el("div");
    counter.style.cssText = "display:flex;align-items:center;justify-content:space-between;padding:8px 14px 0;flex-shrink:0;";
    var stLabel = el("span"); stLabel.style.cssText="font-size:10px;color:var(--dim);font-family:var(--ui);";
    stLabel.textContent = "STEP "+(guideStep+1)+" OF "+total;
    var dots = el("div"); dots.style.cssText="display:flex;gap:4px;";
    for (var di=0;di<total;di++){
      var dot=el("div", "mdt-guide-dot"+(di===guideStep?" on":di<guideStep?" done":""));
      dot.style.cssText="width:"+(di===guideStep?"16":"5")+"px;height:5px;border-radius:3px;background:"+(di===guideStep?"var(--acc)":di<guideStep?"var(--grn)":"var(--bg3)")+";transition:all .3s;cursor:pointer;";
      (function(idx){ dot.addEventListener("click",function(){ guideStep=idx; renderGuide(); }); })(di);
      dots.appendChild(dot);
    }
    /* Passive support link: MobiDevTools is free and maintained by one developer */
    var support = el("a");
    support.href = "https://mobidevtools.sourceforge.io/support.html"; support.target = "_blank"; support.rel = "noopener";
    support.textContent = "♥ Support this project";
    support.title = "MobiDevTools is free and open source — help keep it maintained";
    support.style.cssText = "font-size:11px;font-weight:600;color:var(--pur, #f48fb1);font-family:var(--ui);text-decoration:none;white-space:nowrap;padding:4px 8px;";
    counter.appendChild(stLabel); counter.appendChild(dots); wrap.appendChild(counter);
    var supportRow = el("div");
    supportRow.style.cssText = "text-align:center;padding:4px 14px 0;flex-shrink:0;";
    const heritage = sp("glow-heritage");
    const laurel = el("img");
    laurel.alt = "";
    laurel.addEventListener("error", () => laurel.remove(), { once: true });
    laurel.src = glowBrand.laurel;
    heritage.style.cssText = "display:inline-flex;align-items:center;gap:4px;padding-inline:4px;vertical-align:middle;" +
      "font:600 12px var(--ui);letter-spacing:.04em;";
    laurel.style.cssText = "width:17px;height:17px;object-fit:contain;margin-inline:2px;";
    heritage.append(laurel, tx(glowBrand.signature));
    supportRow.append(support, heritage); wrap.appendChild(supportRow);

    /* ── Main card ── */
    var card = el("div", "mdt-guide-card");
    card.style.cssText = "flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px 20px;text-align:center;min-height:0;";

    /* Icon with animated circle */
    var iconWrap = el("div", "mdt-guide-mark");
    iconWrap.style.cssText = "width:72px;height:72px;border-radius:50%;background:rgba(var(--glow-accent-rgb, 86,156,214),.1);border:2px solid rgba(var(--glow-accent-rgb, 86,156,214),.3);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;animation:mdt-icon-in .4s ease;";
    var iconEl = el("div"); iconEl.style.cssText="font-size:32px;line-height:1;"; iconEl.textContent=step.icon;
    iconWrap.appendChild(iconEl); card.appendChild(iconWrap);

    /* Title */
    var titleEl = el("div", "mdt-guide-name"); titleEl.style.cssText="font-size:16px;font-weight:700;color:var(--wht);font-family:var(--ui);margin-bottom:4px;";
    titleEl.textContent = step.title; card.appendChild(titleEl);

    /* Subtitle */
    var subEl = el("div"); subEl.style.cssText="font-size:11px;color:var(--acc);font-family:var(--ui);margin-bottom:14px;";
    subEl.textContent = step.subtitle; card.appendChild(subEl);

    /* Body text — support
 as line breaks */
    var bodyWrap = el("div"); bodyWrap.style.cssText="max-width:420px;margin:0 auto;";
    step.body.split("\n").forEach(function(line, li) {
      var p = el("div"); p.style.cssText="font-size:12px;color:"+(line.startsWith("•")||line.match(/^[A-Za-z].*=/)?"var(--dim)":"var(--wht)")+";font-family:var(--ui);line-height:1.7;text-align:left;";
      if (!line.trim()) { p.style.height="6px"; } else { p.textContent = line; }
      bodyWrap.appendChild(p);
    });
    card.appendChild(bodyWrap);

    wrap.appendChild(card);

    /* ── Bottom nav ── */
    var nav = el("div", "mdt-guide-nav");
    nav.style.cssText = "display:flex;align-items:center;gap:8px;padding:10px 14px;border-top:1px solid var(--bdr);background:var(--bg1);flex-shrink:0;";

    /* Prev */
    var prevBtn = el("button", "mdt-guide-back");
    prevBtn.style.cssText = "background:var(--bg3);border:1px solid var(--bdr);color:var(--wht);border-radius:4px;padding:7px 14px;font-size:12px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .15s;"+(guideStep===0?"opacity:.3;pointer-events:none;":"");
    prevBtn.textContent = "← Back";
    prevBtn.addEventListener("click",function(){ if(guideStep>0){guideStep--;renderGuide();} });
    nav.appendChild(prevBtn);

    /* Try it / action button */
    if (step.action) {
      var tryBtn = el("button", "mdt-guide-try");
      tryBtn.style.cssText = "background:rgba(var(--glow-accent-rgb, 86,156,214),.12);border:1px solid rgba(var(--glow-accent-rgb, 86,156,214),.3);color:var(--acc);border-radius:4px;padding:7px 14px;font-size:12px;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:all .15s;flex:1;";
      tryBtn.textContent = "▶ Try it";
      tryBtn.addEventListener("mouseenter",function(){ tryBtn.style.background="rgba(var(--glow-accent-rgb, 86,156,214),.2)"; });
      tryBtn.addEventListener("mouseleave",function(){ tryBtn.style.background="rgba(var(--glow-accent-rgb, 86,156,214),.12)"; });
      tryBtn.addEventListener("click",function(){
        step.action();
        /* Flash the button */
        tryBtn.textContent="✓ Done!"; tryBtn.style.color="var(--grn)"; tryBtn.style.borderColor="var(--grn)";
        setTimeout(function(){ tryBtn.textContent="▶ Try it"; tryBtn.style.color="var(--acc)"; tryBtn.style.borderColor="rgba(var(--glow-accent-rgb, 86,156,214),.3)"; },2000);
      });
      nav.appendChild(tryBtn);
    } else {
      var spacer = el("div"); spacer.style.flex="1"; nav.appendChild(spacer);
    }

    /* Next / Finish */
    var nextBtn = el("button", "mdt-guide-next");
    var isLast = guideStep === total-1;
    nextBtn.style.cssText = "background:var(--acc);border:none;color:var(--glow-on-fill, #1e1e1e);border-radius:4px;padding:7px 18px;font-size:12px;font-weight:700;font-family:var(--ui);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .15s;";
    nextBtn.textContent = isLast ? "🎉 Finish" : "Next →";
    nextBtn.addEventListener("click",function(){
      if (isLast) { switchTab("console"); } else { guideStep++; renderGuide(); }
    });
    nav.appendChild(nextBtn);

    wrap.appendChild(nav);
    guideScroll.appendChild(wrap);

  }

  /* ═══════════════════════════════════════════════════════════
     UA PANEL
  ═══════════════════════════════════════════════════════════ */
  function renderUA() {
    uaScroll.textContent="";
    const ua=navigator.userAgent||"Unknown";
    [
      {ic:"🌐",lb:"Browser",v:IS_FIREFOX?"Firefox":/Chrome/.test(ua)?"Chromium-based":/Safari/.test(ua)&&!/Chrome/.test(ua)?"Safari":"Unknown"},
      {ic:"📱",lb:"Device type",v:IS_MOBILE?"Mobile":"Desktop"},
      {ic:"🦊",lb:"iOS / iPadOS",v:IS_IOS?"Yes":"No"},
      {ic:"🕵️",lb:"User Agent",v:ua},
      {ic:"💻",lb:"Platform",v:navigator.platform||"Unknown"},
      {ic:"🌍",lb:"Language",v:navigator.language+(navigator.languages?", ["+navigator.languages.slice(0,3).join(", ")+"]":"")},
      {ic:"📐",lb:"Layout viewport",v:window.innerWidth+"×"+window.innerHeight+" px"},
      {ic:"📐",lb:"Visual viewport",v:window.visualViewport ?
        Math.round(window.visualViewport.width)+"×"+Math.round(window.visualViewport.height)+" px" : "Unavailable"},
      {ic:"🖥",lb:"Screen",v:window.screen?window.screen.width+"×"+window.screen.height+"px":"Unknown"},
      {ic:"🔍",lb:"Device Pixel Ratio",v:String(window.devicePixelRatio||1)},
      {ic:"🧵",lb:"CPU cores",v:String(navigator.hardwareConcurrency||"?")},
      {ic:"💾",lb:"Device RAM",v:navigator.deviceMemory?navigator.deviceMemory+" GB":"—"},
      {ic:"🎮",lb:"Max touch points",v:String(navigator.maxTouchPoints||0)},
      {ic:"🔋",lb:"Online",v:navigator.onLine?"Yes":"No"},
      {ic:"📡",lb:"Connection",v:(navigator.connection&&(navigator.connection.effectiveType||navigator.connection.type))||"Unknown"},
      {ic:"🍪",lb:"Cookies enabled",v:navigator.cookieEnabled?"Yes":"No"},
    ].forEach(({ic,lb,v})=>{
      const row=el("div","mdt-uarow");
      const icon=el("div","mdt-uaicon");icon.textContent=ic;
      const ct=el("div");ct.style.flex="1";ct.style.minWidth="0";
      const lbl=el("div","mdt-ualbl");lbl.textContent=lb;
      const val=el("div","mdt-uaval");val.textContent=v;
      ct.appendChild(lbl);ct.appendChild(val);row.appendChild(icon);row.appendChild(ct);uaScroll.appendChild(row);
    });
  }

  /* ═══════════════════════════════════════════════════════════
     PLUGIN API — the object every plugin receives in mount(container, api)
     Documented in PLUGINS.md. Keep it backwards compatible.
  ═══════════════════════════════════════════════════════════ */
  const _pluginListeners = new Set();
  function makePluginApi(def) {
    const subs = {};
    const ns = "plugin:" + def.id + ":";
    const api = {
      version: MDT_VERSION,
      apiVersion: (modules.MDT_PLUGINS && modules.MDT_PLUGINS.API_VERSION) || 1,
      panelOpenedAt: PANEL_T0,
      get maskCredentials() { return SET.maskCredentials; },
      id: def.id,
      isMobile: IS_MOBILE,
      ui: {
        el: function (tag, cls, text) { const e = el(tag, cls || ""); if (text !== undefined) e.textContent = String(text); return e; },
        button: function (label, onClick, cls) { const b = el("button", "mdt-chip" + (cls ? " " + cls : "")); b.textContent = label; if (onClick) b.addEventListener("click", onClick); return b; },
        toolbar: function () { return el("div", "mdt-toolbar mdt-plugin-toolbar"); },
        input: function (placeholder, onInput) { const i = el("input", "mdt-tbinput"); i.placeholder = placeholder || ""; i.spellcheck = false; i.setAttribute("autocapitalize", "off"); if (onInput) i.addEventListener("input", function () { onInput(i.value); }); return i; },
        split: function () {
          const rootEl = el("div", "mdt-plugin-split"), left = el("div", "mdt-plugin-left"), right = el("div", "mdt-plugin-right");
          rootEl.appendChild(left); rootEl.appendChild(right); return { root: rootEl, left: left, right: right };
        },
        section: function (title) { const s = el("div", "mdt-plugin-section"); const h = el("div", "mdt-dsec"); h.textContent = title; s.appendChild(h); return s; },
        empty: function (msg) { const e = el("div", "mdt-plugin-empty"); e.textContent = msg; return e; },
        badge: function (text, color) { const b = sp("mdt-plugin-badge", text); if (color) b.style.background = color; return b; },
        icon: function (paths) { return svg(paths); },
        inspect: function (value, opts) { return INS ? INS.render(waive(value), opts || {}) : el("span", "", String(value)); },
        table: function (data, columns) { return INS ? INS.table(waive(data), columns) : el("div"); },
        onTap: onTap,
        copy: copyText,
        download: function (name, text, mime) {
          const b = new Blob([String(text)], { type: mime || "text/plain" });
          const u = URL.createObjectURL(b); const a = document.createElement("a");
          a.href = u; a.download = String(name || "download.txt");
          document.documentElement.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
        },
        addStyle: function (css) { installStyle(SHADOW, String(css)); }
      },
      page: {
        get window() { return W; },
        document: document,
        evaluate: function (code) { return evaluate(String(code)).then(function (r) { if (r.ok) return r.value; throw r.error; }); },
        highlight: function (node) { highlightNode(node); },
        unhighlight: function () { highlightNode(null); },
        reveal: function (node) { const x = (node); if (x && x.nodeType === 1) { switchTab("elements"); renderDom(document.documentElement, x); selectDomNode(x); } },
        get selectedElement() { return ST.domSel || null; },
        pick: function () { return pickElement(); },
        get listenerTracking() { return !!(HOOKS && HOOKS.listenerTracking); },
        get earlyCapture() { return !!(HOOKS && HOOKS.early); },
        listeners: function (target) {
          if (!HOOKS || !HOOKS.listenersFor) return null;
          let x; try { x = (target); } catch (e) { x = target; }
          return (HOOKS.listenersFor(x) || []).map(function (r) { return { type: r.type, capture: r.capture, passive: r.passive, once: r.once, where: r.where }; });
        },
        reload: function () { location.reload(); },
        unwrap: waive
      },
      console: {
        log: function () { addLog({ type: "log", args: Array.prototype.map.call(arguments, waive) }); },
        info: function () { addLog({ type: "info", args: Array.prototype.map.call(arguments, waive) }); },
        warn: function () { addLog({ type: "warn", args: Array.prototype.map.call(arguments, waive) }); },
        error: function () { addLog({ type: "error", args: Array.prototype.map.call(arguments, waive) }); },
        list: function () {
          return ST.logs.filter(function (e) { return e.type !== "nav"; }).map(function (e) {
            return { type: e.type, text: e.text || "", source: e.src ? e.src.label : "", url: e.src ? e.src.url : "", restored: !!e.restored, count: e.count || 1, time: e.ts };
          });
        }
      },
      network: {
        list: function () {
          return ST.net.map(function (n) { const o = {}; for (const k in n) if (k[0] !== "_") o[k] = n[k]; return o; });
        }
      },
      sources: {
        open: function (url, line) { openSourceAt(String(url), line || 1); }
      },
      storage: {
        get: function (key, dflt) { return glowRuntime.settings.get(ns + key).then(function (o) { return (ns + key) in o ? o[ns + key] : dflt; }, function () { return dflt; }); },
        set: function (key, val) { const o = {}; o[ns + key] = val; return glowRuntime.settings.set(o); }
      },
      on: function (name, fn) {
        (subs[name] = subs[name] || []).push(fn); _pluginListeners.add(name);
        return function () { const a = subs[name] || []; const i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); };
      },
      toast: toast,
      _emit: function (name, arg) { (subs[name] || []).slice().forEach(function (f) { try { f(arg); } catch (e) { logMsg("error", "[plugin " + def.id + "] " + name + " handler: " + e.message, e.stack || ""); } }); }
    };
    return api;
  }

  /* Small transient notification inside the panel */
  let _toastEl = null, _toastT = null;
  function toast(msg) {
    if (!_toastEl) { _toastEl = el("div", "mdt-toast"); root.appendChild(_toastEl); }
    _toastEl.textContent = String(msg);
    _toastEl.classList.add("on");
    clearTimeout(_toastT); _toastT = setTimeout(function () { _toastEl.classList.remove("on"); }, 1800);
  }

  /* Tap that ignores scroll gestures (fixes "scroll is treated as a tap") */
  function onTap(node, fn) { node.addEventListener("click", fn); }

  /* ═══════════════════════════════════════════════════════════
     PAGE-LEVEL PLUGINS
     A page (typically your own app in development) can add a tab:
       window.MobiDevTools.registerPanel({ id, title, render(container, api) })
     or, before the panel is open:
       (window.__MOBIDEVTOOLS_PLUGINS__ = window.__MOBIDEVTOOLS_PLUGINS__ || []).push({...})
     The page plugin renders into a light-DOM container positioned over the
     panel. It never receives a node of MobiDevTools' own (closed) UI, so a
     page cannot use a plugin to read the network headers shown here.
  ═══════════════════════════════════════════════════════════ */
  const pagePlugins = {};
  const pageLayers = new Map();
  function applyPageLayerTheme(layer) {
    const colors = glowThemes[glowTheme].colors;
    layer.style.setProperty("background", colors?.bg ?? "#1e1e1e", "important");
    layer.style.setProperty("color", colors?.wht ?? "#d4d4d4", "important");
    layer.style.setProperty("color-scheme", colors?.["glow-scheme"] ?? "normal", "important");
  }
  function createPageLayer(id, box) {
    const layer = document.createElement("mobidevtools-plugin-layer");
    layer.dataset.glowPanel = id;
    layer.setAttribute("style", "all: initial !important; position: fixed !important; z-index: 2147483646 !important; display: none !important; overflow: auto !important; font: 12px system-ui, sans-serif !important; box-sizing: border-box !important;");
    applyPageLayerTheme(layer);
    layer.appendChild(box);
    layer.addEventListener("focusin", syncPanelViewport);
    layer.addEventListener("focusout", syncPanelViewport);
    return layer;
  }
  function placePageLayer(panel, layer) {
    if (!layer.isConnected) document.documentElement.appendChild(layer);
    const r = panel.getBoundingClientRect();
    for (const [key, value] of [["left", r.left + "px"], ["top", r.top + "px"], ["width", r.width + "px"],
      ["height", r.height + "px"], ["display", "block"]]) {
      if (layer.style.getPropertyValue(key) !== value) layer.style.setProperty(key, value, "important");
    }
  }
  function syncPageLayers() {
    for (const [id, layer] of pageLayers) {
      if (panelShown(id)) placePageLayer(PANEL_MAP[id], layer);
    }
  }
  function focusedPlugin() {
    const documentFocus = document.activeElement;
    if (!pageLayers.size || !documentFocus?.closest("mobidevtools-plugin-layer")) return null;
    for (const [id, layer] of pageLayers) {
      if (!layer.contains(documentFocus)) continue;
      let active = documentFocus;
      while (active.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
      return { id, active };
    }
    return null;
  }
  // Position changes from a transform don't generate a ResizeObserver record.
  for (const type of ["transitionend", "transitioncancel"]) {
    root.addEventListener(type, event => {
      if (event.target === root && event.propertyName === "transform") syncPageLayers();
    });
  }
  function registerPagePlugin(raw) {
    const d = waive(raw);
    let id, title, icon, render;
    try { id = String(d.id); title = String(d.title); render = d.render; icon = Array.isArray(d.icon) ? Array.from(d.icon).map(String) : null; } catch (e) { throw new Error("invalid plugin definition"); }
    if (typeof render !== "function") throw new Error("render(container, api) is required");
    title = title.replace(/[\x00-\x1f]/g, "").slice(0, 40) || "Page plugin";
    const pid = "page-" + id.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24);
    if (pagePlugins[pid]) throw new Error("a page plugin with this id is already registered");
    if (Object.keys(pagePlugins).length >= 8) throw new Error("too many page plugins (max 8)");
    pagePlugins[pid] = { box: null };
    modules.MDT_PLUGINS.register({
      id: pid, title: title, icon: icon || ["R4,4,16,16,2", "M9 9h6v6H9z"], order: 200, source: "page",
      description: "Page plugin registered by " + location.hostname,
      mount: function (container, api) {
        const box = document.createElement("div");
        box.setAttribute("style", "width:100%;height:100%;overflow:auto;");
        let started = false;
        const pageApi = { version: MDT_VERSION, host: location.hostname };
        ["log", "info", "warn", "error"].forEach(function (lvl) {
          publish(function () { addLog({ type: lvl, args: Array.prototype.map.call(arguments, waive), msgPrefix: "[" + title + "]" }); }, pageApi, { defineAs: lvl });
        });
        container.appendChild(api.ui.empty("Page plugin “" + title + "” from " + location.hostname));
        const layer = createPageLayer(pid, box);
        pageLayers.set(pid, layer);
        const resize = new ResizeObserver(() => { if (panelShown(pid)) placePageLayer(container, layer); });
        resize.observe(container);
        return {
          onShow: function () {
            placePageLayer(container, layer);
            if (!started) {
              started = true;
              try { render.call(d, box, pageApi); }
              catch (e) { logMsg("error", "[page plugin " + title + "] render() failed: " + e.message); }
            }
          },
          onHide: function () { layer.style.setProperty("display", "none", "important"); },
          dispose: function () { resize.disconnect(); pageLayers.delete(pid); layer.remove(); }
        };
      }
    });
  }
  function exposePagePluginApi() {
    if (!W || !modules.MDT_PLUGINS) return;
    try {
      const api = { version: MDT_VERSION };
      publish(function (def) { registerPagePlugin(def); return true; }, api, { defineAs: "registerPanel" });
      W.MobiDevTools = api;
      const queued = W.__MOBIDEVTOOLS_PLUGINS__;
      if (queued && typeof queued.length === "number") {
        for (let i = 0; i < queued.length; i++) { try { registerPagePlugin(queued[i]); } catch (e) { logMsg("error", "[page plugin] " + e.message); } }
      }
    } catch (e) {}
  }

  /* ═══════════════════════════════════════════════════════════
     EXTENSION MESSAGES
  ═══════════════════════════════════════════════════════════ */
  function applyMenuIntent({ tab, snippets, inspect, target }) {
    if (!visible) showPanel();
    if (inspect) {
      if (target?.isConnected && target.ownerDocument === document) finishPick(target);
      else { switchTab("elements"); startInspect(); }
    } else if (tab) {
      switchTab(tab);
      if (snippets) showSnippetsNav();
    }
  }
  glowRuntime.listen(function (msg) {
    if (!msg) return;
    switch (msg.action) {
      case "toggle":
        togglePanel();
        return Promise.resolve({ ok: true, visible: visible });
      case "setVisibility":
        if (msg.visible) showPanel(); else hidePanel();
        return Promise.resolve({ ok: true });
      case "openFromMenu":
        applyMenuIntent(msg.intent);
        return;
      case "closeDevTools":
        closeDevTools(true);
        return Promise.resolve({ ok: true });
      case "navigate":
        setTimeout(runDetectors, 800);
        pluginsEmit("navigate", msg.url);
        if (panelShown("elements")) renderDom(document.documentElement, ST.domSel?.isConnected ? ST.domSel : null);
        if (panelShown("sources")) collectSources();
        if (panelShown("ua")) renderUA();
        return;
      case "netBatch":
        onNetBatch(msg.entries || [], msg.removed || []);
        if (_pluginListeners.has("network")) pluginsEmit("network", msg.entries || []);
        return;
    }
  });

  /* ═══════════════════════════════════════════════════════════
     AI ASSISTANCE (4.3) — see ai.js. On-device only: the model runs inside
     Firefox on the user's computer, nothing is sent anywhere.
  ═══════════════════════════════════════════════════════════ */
  function initAI() {
    if (!modules.MDT_AI) return;
    try {
      modules.MDT_AI.init({
        styleTarget: SHADOW, mobile: IS_MOBILE,
        send: function (m) { return glowRuntime.send(m); },
        toast: toast, copy: copyText
      });
    } catch (e) { internalError("initAI", e); }
  }
  /* A few lines of the file around the failing line (">>" marks it). Uses the
     Sources cache, or re-reads the file like the Sources viewer does. */
  function aiCodeAround(src) {
    if (!src || !src.url || !/^(https?|file):/.test(src.url)) return Promise.resolve("");
    const cached = ST.srcCache[src.url];
    const load = cached ? Promise.resolve(cached) : Promise.race([
      modules.network.fetch(src.url, { credentials: mdtCred(src.url), cache: "force-cache" }).then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; }),
      new Promise(function (res) { setTimeout(function () { res(""); }, 2500); })
    ]);
    return load.then(function (txt) {
      if (!txt || txt.length > 6000000) return "";
      const lines = txt.split("\n"), n = src.line | 0;
      if (n < 1 || n > lines.length) return "";
      const out = [];
      for (let i = Math.max(1, n - 6); i <= Math.min(lines.length, n + 4); i++) {
        let l = lines[i - 1];
        if (l.length > 400) {
          const c = i === n && src.col ? src.col : 0;
          const a = Math.max(0, c - 200);
          l = (a ? "…" : "") + l.slice(a, a + 400) + "…";
        }
        out.push((i === n ? ">> " : "   ") + i + "  " + l);
      }
      return out.join("\n");
    });
  }
  /* The sparkles open the explanation right under the error; a second tap closes it. */
  function aiExplainClose(e) {
    const p = e._aiPanel; if (!p) return;
    const r = p.closest(".mdt-logentry");
    p.remove(); e._aiPanel = null;
    if (r) { r.classList.remove("mdt-ai-open"); const a = r.querySelector(".mdt-ai-ask"); if (a) a.setAttribute("aria-expanded", "false"); }
  }
  function aiExplainEntry(e, row, body, ask) {
    if (!modules.MDT_AI) return;
    if (e._aiPanel) { aiExplainClose(e); return; }
    const src = e.src || null;
    const p = modules.MDT_AI.explainPanel(
      { type: e.type, text: e.text || e.msg || "", stack: e.stk ? cleanStack(e.stk) : "", src: src },
      aiCodeAround(src),
      function () { aiExplainClose(e); });
    e._aiPanel = p;
    body.appendChild(p); row.classList.add("mdt-ai-open"); ask.setAttribute("aria-expanded", "true");
    ask.classList.add("mdt-ai-spark"); setTimeout(function () { ask.classList.remove("mdt-ai-spark"); }, 700);
    const a = p.getBoundingClientRect(), w = logWrap.getBoundingClientRect();
    if (a.bottom > w.bottom) logWrap.scrollTop += Math.min(a.bottom - w.bottom + 8, a.top - w.top);
  }

  /* ═══════════════════════════════════════════════════════════
     INIT
  ═══════════════════════════════════════════════════════════ */
  function boot() {
    try { bootInner(); } catch (e) { internalError("boot", e); }
  }
  function bootInner() {
    initAI();
    if (INS) INS.configure({
      onNodeClick: function (n) { switchTab("elements"); renderDom(document.documentElement, n); selectDomNode(n); },
      onNodeHover: function (n) { highlightNode(n); },
      onStoreGlobal: function (v) {
        if (!W) return;
        let i = 1; while (("temp" + i) in W) i++;
        W["temp" + i] = v;
        logMsg("info", "Stored as global variable: temp" + i);
      },
      onCopy: copyText,
      menuHost: SHADOW
    });
    const settingsP = glowRuntime.settings.get([SETTINGS_KEY, "mdtHistory"]).catch(function () { return {}; });
    const helloP = glowRuntime.send({ action: "hello" }).catch(function () { return null; });
    Promise.all([settingsP, helloP]).then(function (res) { try { bootDone(res); } catch (e) { internalError("bootDone", e); } });
    function bootDone(res) {
      const stored = res[0] || {}, hello = res[1];
      applyLoadedSettings(stored[SETTINGS_KEY]);
      const diskHistory = SET.keepHistory && SET.historyAcrossReload ? readSession(historySessionKey, []) : [];
      const history = stored.mdtHistory || diskHistory;
      if (Array.isArray(history)) ST.history = history.filter(value => typeof value === "string").slice(-300);
      ST.snippets = loadSavedSnippets();
      if (Array.isArray(SET.watches)) { ST.watches = SET.watches.map(function (x) { return { expr: x }; }); renderWatches(); }
      let restored = 0;
      if (hello) {
        if (SET.preserveLog && hello.logs) {
          hello.logs.forEach(function (l) {
            if (!l || typeof l.text !== "string" || typeof l.type !== "string") return;
            if (l.type === "nav") addLog({ type: "nav", msg: SET.maskCredentials ? maskText(l.text) : l.text, restored: true });
            else { addLog({ type: l.type, msg: SET.maskCredentials ? maskText(l.text) : l.text, restored: true, srcLabel: l.src, ts: l.ts, src: l.srcUrl ? { url: l.srcUrl, line: l.srcLine || 1, label: l.src } : null }); restored++; }
          });
        }
        if (hello.net && hello.net.length) onNetBatch(hello.net);
        try { glowRuntime.send({ action: "setPreserve", preserveLog: SET.preserveLog, preserveNet: SET.preserveNet }).catch(function () {}); } catch (e) {}
      }
      logMsg("info", "Glow · MobiDevTools " + MDT_VERSION + " — " + (document.title || location.hostname));
      if (HOOKS && HOOKS.supported) {
        HOOKS.subscribe(onHookRecord);
        if (!HOOKS.early && !restored) logMsg("info", "↻ Reload the page to capture console output, errors and event listeners from the very first line.");
      } else {
        logMsg("warn", "Page console capture is unavailable.");
      }
      exposePagePluginApi();
      runDetectors();
      const pending = readSession("glow:plugin:pharos:pending", null);
      const last = pending?.url === location.origin + location.pathname && Date.now() - pending.at < 120000 ? "pharos" : SET.lastTab || "console";
      if (pendingMenuAction) {
        const intent = pendingMenuAction;
        pendingMenuAction = null;
        applyMenuIntent(intent);
      } else {
        const preferred = tabEls[last] && tabEls[last].dataset.detecting === "1" ? "console" : last;
        portraitTab = preferred;
        switchTab(workspace.main && visibleTabIds().includes(workspace.main) ? workspace.main : preferred, true);
      }
    }
  }
  boot();
  panelReady = true;
  if (launchVisibility === "collapsed") hidePanel(); else showPanel();
})();

}
const activationKey = Symbol.for("glow.safari.activate");
const navigationHooks = createMethodHooks();
let stopNavigation;
let pendingMenuAction;

function publish(callback, target, options) {
  if (options) target[options.defineAs] = callback;
  return callback;
}

function startCapture() {
  if (hooksEnabled) return;
  hooksEnabled = true;
  if (!modules.__MDT_HOOKS__) installPageHooks();
  modules.__MDT_HOOKS__?.start();
  if (!modules.network) startNetworkCapture();
  modules.network?.setEnabled(true);
  modules.vitals ||= createVitals();
  modules.vitals.start();
  stopNavigation = observeNavigation();
}

function stopCapture() {
  hooksEnabled = false;
  stopNavigation?.();
  stopNavigation = null;
  modules.vitals?.stop();
  modules.__MDT_HOOKS__?.stop();
}

function activate(visibility) {
  launchVisibility = visibility;
  startCapture();
  if (activating) return true;
  activating = true;
  function mount() {
    mountingPanel = true;
    try { mountPanel(); return true; }
    catch (error) {
      stopCapture();
      writeSession(sessionKey, null);
      pendingMenuAction = null;
      console.error("Glow could not open", error);
      return false;
    } finally { activating = false; mountingPanel = false; }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
    return true;
  }
  return mount();
}

window[activationKey] = () => {
  if (!panelReady) return activate("open");
  startCapture();
  notify({ action: closed ? "setVisibility" : "toggle", visible: true });
  return true;
};

function openGlowFromMenu(intent) {
  if (!panelReady) {
    pendingMenuAction = intent;
    return activate("open");
  }
  startCapture();
  notify({ action: "openFromMenu", intent });
}

startNetworkCapture();
modules.network.setEnabled(true);
installPageMenuShortcut();
const savedVisibility = readSession(sessionKey, null);
if (savedVisibility === "open" || savedVisibility === "collapsed") activate(savedVisibility);

function observeNavigation() {
  let lastURL = location.href;
  function reportNavigation() {
    if (!panelReady || !hooksEnabled || lastURL === location.href) return;
    lastURL = location.href;
    notify({ action: "navigate", url: lastURL });
  }
  const scope = new AbortController();
  addEventListener("popstate", reportNavigation, { signal: scope.signal });
  addEventListener("hashchange", reportNavigation, { signal: scope.signal });
  for (const method of ["pushState", "replaceState"]) {
    navigationHooks.wrap(history, method, original => function (...args) {
      const result = Reflect.apply(original, this, args);
      reportNavigation();
      return result;
    });
  }
  return () => { scope.abort(); navigationHooks.restore(); };
}

})();
