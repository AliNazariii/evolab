export const defaults={width:64,height:40,initial:100,food:4,regen:.016,mutation:.055,season:false,shock:false,barrier:false,bottleneck:false,predation:false,sexual:false}
export const presets=[
 ['Stable habitat',{},'How does a population change under constant conditions?','Competition may shift the distribution of inherited traits.'],
 ['Scarce resources',{regen:.004},'How does slower renewal affect abundance?','Fewer organisms may persist.'],
 ['Rich resources',{regen:.032},'Does faster renewal support more consumers?','Mean abundance may increase.'],
 ['Mixed diets',{predation:true},'Does energy transfer between organisms change diet evolution?','The distribution of diet preferences may shift.'],
 ['Climate shift',{shock:true},'What follows an abrupt warming at tick 300?','Climate-sensitive lineages may lose abundance.'],
 ['Divided habitat',{barrier:true},'Do isolated neighborhoods diverge?','Trait frequencies may diverge across the barrier.'],
 ['High mutation',{mutation:.32},'Does higher mutation maintain variation?','Trait variance may increase.'],
 ['Bottleneck',{bottleneck:true},'What survives a random cull at tick 300?','One realization may lose rare founder families.']
]
