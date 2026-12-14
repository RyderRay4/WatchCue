// Provider, seasonal setting, genre tags, year or season/episode, title.
const genres={d:'Documentary',h:'Horror',a:'Action & sci-fi',c:'Comedy',r:'Romance & drama',n:'Animation',m:'Mystery & spooky',f:'Family & fantasy'}
const builtTags=['af','rc','r','am','rc','c','rc','cf','nc','nca','r','cf']
const additions=`0 C nf 2019 Klaus
0 C rf 2020 Jingle Jangle: A Christmas Journey
0 C cf 2018 The Christmas Chronicles
0 C cf 2020 The Christmas Chronicles 2
0 C rc 2021 Love Hard
0 C rc 2022 Falling for Christmas
0 C rc 2024 Hot Frosty
0 C rc 2024 The Merry Gentlemen
0 C rc 2024 Our Little Secret
0 C rc 2021 Single All the Way
0 C rf 2017 A Christmas Prince
0 C rf 2018 A Christmas Prince: The Royal Wedding
0 C rf 2019 A Christmas Prince: The Royal Baby
0 C rcf 2018 The Princess Switch
0 C rcf 2020 The Princess Switch: Switched Again
0 C rcf 2021 The Princess Switch 3: Romancing the Star
0 C rf 2019 The Knight Before Christmas
0 C rc 2019 Let It Snow
0 C cf 2023 Family Switch
0 C nf 2024 That Christmas
0 C f 2020 The Claus Family
0 C f 2021 A Boy Called Christmas
0 C rc 2020 Operation Christmas Drop
0 C rc 2020 Holidate
0 C rc 2024 Meet Me Next Christmas
0 C rc 2023 Best. Christmas. Ever!
0 C f 2021 David and the Elves
0 C cr 2022 Christmas with You
0 C r 2022 The Noel Diary
0 C cr 2021 A Castle for Christmas
0 C cr 2023 Christmas as Usual
0 C f 2022 The Claus Family 3
0 H cm 2020 Hubie Halloween
0 H mcf 2022 The Curse of Bridge Hollow
0 H mf 2020 A Babysitter’s Guide to Monster Hunting
0 F nm 2022 Wendell & Wild
0 U rc 2019 The Last Summer
0 U r 2022 Along for the Ride
0 U r 2021 A Week Away
0 U rc 2021 The Kissing Booth 3
0 U cr 2020 The Kissing Booth 2
0 P rc 2022 Senior Year
0 P rc 2020 The Prom
0 P rc 2019 The Perfect Date
0 P rc 2021 To All the Boys: Always and Forever
0 V rc 2020 To All the Boys: P.S. I Still Love You
0 B rc 2018 To All the Boys I’ve Loved Before
0 W r 2023 Society of the Snow
0 W am 2022 Black Crab
2 C cf 1990 Home Alone
2 C cf 1992 Home Alone 2: Lost in New York
2 C cf 1997 Home Alone 3
2 C cf 2021 Home Sweet Home Alone
2 C cf 1994 The Santa Clause
2 C cf 2002 The Santa Clause 2
2 C cf 2006 The Santa Clause 3: The Escape Clause
2 C cf 2019 Noelle
2 C cf 1992 The Muppet Christmas Carol
2 C nf 2009 A Christmas Carol
2 C nf 1999 Mickey’s Once Upon a Christmas
2 C nf 2004 Mickey’s Twice Upon a Christmas
2 C nfm 1993 The Nightmare Before Christmas
2 C rf 2018 The Nutcracker and the Four Realms
2 C cf 1998 I’ll Be Home for Christmas
2 C af 2013 Iron Man 3
2 C acf 2022 The Guardians of the Galaxy Holiday Special
2 C nf 2023 Diary of a Wimpy Kid Christmas: Cabin Fever
2 C nf 2020 The LEGO Star Wars Holiday Special
2 C cf 2023 Dashing Through the Snow
2 H mcf 1993 Hocus Pocus
2 H mcf 2022 Hocus Pocus 2
2 H mf 1998 Halloweentown
2 H mf 2001 Halloweentown II: Kalabar’s Revenge
2 H mf 2004 Halloweentown High
2 H mf 2006 Return to Halloweentown
2 H mf 2005 Twitches
2 H mf 2007 Twitches Too
2 H nfm 2021 LEGO Star Wars Terrifying Tales
2 H nfm 1949 The Adventures of Ichabod and Mr. Toad
2 F nf 2017 Coco
2 U nf 2021 Luca
2 U rcf 2007 High School Musical 2
2 U rcf 2008 Camp Rock
2 U rcf 2010 Camp Rock 2: The Final Jam
2 U cf 1998 The Parent Trap
2 U cf 1993 The Sandlot
2 U cf 1995 Heavyweights
2 U cf 2013 Teen Beach Movie
2 U cf 2015 Teen Beach 2
2 U nf 2011 Phineas and Ferb the Movie: Across the 2nd Dimension
2 W nf 2013 Frozen
2 F nf 2019 Frozen II
2 W af 2005 The Chronicles of Narnia: The Lion, the Witch and the Wardrobe
2 W cf 1993 Cool Runnings
2 W rf 2005 Ice Princess
2 B cf 2005 Sky High
2 B cf 2010 Diary of a Wimpy Kid
2 P rcf 2008 High School Musical 3: Senior Year
2 P rcf 2011 Prom
2 N rf 2006 High School Musical
5 C acf 2024 Red One
5 C cf 2023 Candy Cane Lane
5 C rc 2022 Something from Tiffany’s
5 C rc 2022 Your Christmas or Mine?
5 C rc 2023 Your Christmas or Mine 2
5 C ncf 2023 Merry Little Batman
5 H amc 2023 Totally Killer
5 H m 2023 Dark Harvest
6 C cf 2022 Spirited
6 C nf 2022 The Boy, the Mole, the Fox and the Horse
6 C nf 1965 A Charlie Brown Christmas
6 H nf 1966 It’s the Great Pumpkin, Charlie Brown
6 T nf 1973 A Charlie Brown Thanksgiving
6 N nf 2021 Snoopy Presents: For Auld Lang Syne
6 V nf 1975 Be My Valentine, Charlie Brown
6 E nf 1974 It’s the Easter Beagle, Charlie Brown
3 C cf 2003 Elf
3 C nf 2004 The Polar Express
3 C cf 1983 A Christmas Story
3 C cf 2022 A Christmas Story Christmas
3 C cf 1989 National Lampoon’s Christmas Vacation
3 C am 1992 Batman Returns
3 C cm 1984 Gremlins
3 C cf 2007 Fred Claus
3 N rc 2011 New Year’s Eve
3 V rc 2010 Valentine’s Day
4 C cf 2000 How the Grinch Stole Christmas
4 C nf 2018 The Grinch
4 C rc 2003 Love Actually
4 C rc 2006 The Holiday
4 E nf 2011 Hop
7 C cf 2024 Dear Santa
7 T c 1987 Planes, Trains and Automobiles
1 C rc 2020 Happiest Season
1 C ac 1988 Die Hard
1 C cf 1996 Jingle All the Way
1 C cf 2006 Deck the Halls
1 J a 1996 Independence Day
1 U rc 2022 Fire Island
4 C c 111 Brooklyn Nine-Nine|Christmas
4 C c 212 Parks and Recreation|Christmas Scandal
4 C c 209 30 Rock|Ludachristmas
4 C c 110 Community|Comparative Religion
4 C c 307 Superstore|Christmas Eve
4 C cm 210 Psych|Gus’s Dad May Have Killed an Old Guy
4 C m 409 Monk|Mr. Monk and the Secret Santa
1 C nc 309 Bob’s Burgers|God Rest Ye Merry Gentle-Mannequins
1 C c 210 Abbott Elementary|Holiday Hookah
1 C rc 109 New Girl|The 23rd
1 C cf 307 Malcolm in the Middle|Christmas
1 C r 206 The Bear|Fishes
1 C c 211 How I Met Your Mother|How Lily Stole Christmas
1 C r 212 Grey’s Anatomy|Grandma Got Run Over by a Reindeer
1 C r 110 This Is Us|Last Christmas
1 C r 210 Glee|A Very Glee Christmas
1 H m 104 American Horror Story|Halloween: Part 1
1 H m 206 Buffy the Vampire Slayer|Halloween
1 T c 208 Fresh Off the Boat|Huangsgiving
1 C c 110 black-ish|Black Santa/White Christmas
2 C a 106 Hawkeye|So This Is Christmas?
2 C nf 152 Bluey|Verandah Santa
2 U nf 101 Gravity Falls|Tourist Trapped
2 U nf 101 Phineas and Ferb|Rollercoaster
2 C cf 108 Jessie|Christmas Story
2 C cf 121 The Suite Life of Zack & Cody|Christmas at the Tipton
2 H cf 117 Hannah Montana|Torn Between Two Hannahs
2 C cf 101 The Santa Clauses|Chapter One: Good to Ho
3 C c 211 The Big Bang Theory|The Bath Item Gift Hypothesis
3 C rc 111 Gossip Girl|Roman Holiday
3 C r 113 The O.C.|The Best Chrismukkah Ever
3 C am 308 Supernatural|A Very Supernatural Christmas
3 C c 115 The Fresh Prince of Bel-Air|Deck the Halls
3 C c 309 Curb Your Enthusiasm|Mary, Joseph and Larry
3 W am 108 The Last of Us|When We Are in Need
0 C rc 406 Emily in Paris|Last Christmas
0 C m 111 Chilling Adventures of Sabrina|A Midwinter’s Tale
0 C r 101 Home for Christmas|The Big Christmas Lie
0 C r 101 A Storm for Christmas|Episode 1
0 C c 101 Merry Happy Whatever|Welcome, Matt
0 C rc 101 I Hate Christmas|Episode 1
0 C c 101 How to Ruin Christmas|Episode 1
0 U r 101 Outer Banks|Pilot
0 U r 101 Surviving Summer|Exile
0 W m 101 The Åre Murders|Hidden in Snow: Part 1
0 B rc 101 Never Have I Ever|Pilot
0 B m 101 Wednesday|Wednesday’s Child Is Full of Woe
0 B rc 101 Sex Education|Episode 1
0 B rc 101 Ginny & Georgia|Pilot
5 U r 101 The Summer I Turned Pretty|Summer House
5 C rc 101 With Love|Nochebuena
6 C c 204 Ted Lasso|Carol of the Bells
7 C c 112 Frasier|Miracle on Third or Fourth Street
7 T c 509 Cheers|Thanksgiving Orphans
7 C m 611 NCIS|Silent Night
3 C nc 109 South Park|Mr. Hankey, the Christmas Poo
0 S rc 2024 Irish Wish
0 D f 2020 David Attenborough: A Life on Our Planet
0 M rc 2019 Otherhood
0 R r 2021 Fatherhood
2 D f 2022 Polar Bear
2 R nf 2003 Finding Nemo
2 M nf 2012 Brave
7 A nc 119 SpongeBob SquarePants|Fools in April / Neptune’s Spatula
0 X hm 2017 The Ritual
0 X hm 2020 His House
0 X hc 2017 The Babysitter
0 U hm 2021 Fear Street: Part One - 1994
0 X hc 2023 The Conference
0 X hm 2021 There's Someone Inside Your House`.split('\n').map(line=>{
const [provider,k,tags,code,...rest]=line.split(' '),[name,episode]=rest.join(' ').split('|')
return {name,provider:+provider,tags,movie:!episode,year:episode?null:+code,eps:[[k,episode?+code.slice(0,-2):0,episode?+code.slice(-2):0,episode||name]]}
})

for(const item of additions)if(['Dark Harvest','Totally Killer','American Horror Story','Supernatural','Buffy the Vampire Slayer','Chilling Adventures of Sabrina','The Last of Us','Gremlins'].includes(item.name))item.tags+='h'
