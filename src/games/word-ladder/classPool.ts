// The 100 words of the class ladder. Any two of them can be connected, using common words only.
export const POOL = `
  baby bash bass bird born bush calf calm copy cork corn cube damp darn dash ding dove earn ease east
  easy fact fall farm fast fell fill film find foot full gill goat gone hash herb herd hero hers hill
  holy home hope hose hull joke kind king lamp lend lime look loop lure many mask mass math moon navy
  neck nest node nope nose pass peak peek pick rant rash rift ring rode root rope saga sand sang sell
  send sing some sure tall tell tend till torn type vast wall wash well wing woke yard yarn yell zone
`.trim().split(/\s+/);

/** Fewest steps from every student's word to their target. */
export const CLASS_PAR = 5;

// Row i marks, as a hex number whose bit j stands for word j, the words exactly CLASS_PAR steps from word i,
// both by common words and by every word the game accepts. Work these out again if POOL or words.ts changes.
const FITS = `
  463ef91218026fff8de219e40 463ef9d818c3efff9fe018f40 463ef95848c3df7f9fe009f40 4b4ac825fff651f84ef395860
  05cf340fe3b46406c1d78d080 fa979e584c47a0603a2c32c88 a060c7a29cbf9007f218d3f0f a964d5a7bcb7b6f1731b97f30
  538b0f0e20fdd000402f0f0c6 47cf3f0e22b47406c0778d0c7 47cf3f0721bc7406c0f78d0e7 21e1271e20dc9097c217ad0ef
  0c5ab032201e091f8d1580fdd 842e31f41f00afd85bc5041e0 bca1c7f919c7a0e0320c32f98 3bf30920e32893178e3ee0f17
  316417470309a407d21fa40eb c60edd6de532f72eefe11c820 461e38595041ef9f9fe008040 c83ef9b08d825f792d4019ed8
  b8a1c7c958c7b0e0322c33f98 d6aeabf814c1baa7bfc418f99 a514f5ef1cc3f407f0031ff30 c6273dadfc51f7f050011c1e0
  8838f1b08d825f71218019ed8 9c30e2eb3d7dc6e6b2016872f 987456501d7faae7a202e261f b87456519e262af7a0126241f
  697349a0c33993e68012e3097 f3a02eb5ec244b004c637e8ee 9c6472a9193d76e12202e900f 9874d7f21ffdaae02202eb02f
  cb8fd8aebd260061602f560e6 73c3094de319110fdcf7a40e0 bca1c7e918c7e0ffb20c32fd8 04bf6c22c4ee47f861e679e57
  47f9603025f65bf874d6d98c7 04bf6c22c6ee47f861e679e57 04bf6c22c6ee47f861e679e57 9874d7b01ffdaa07e000e300f
  14743700a2be6407c098cb88f 7346181e02792c07ddfba40af 534e1b17c2793c07ddf9860af 532e1b13c0203c07cdeb4688b
  9c6067ba1ab55607a318eb00f f66b2f11c2e4090f8ffaea087 694388e8de7881f6843cf2697 1bd349a0fe0c92e90ad2c3007
  ace9a7bb3eb609c1251fa8fcc 498b49651d6980f84ccf766b3 63c41942c2890117c63ce071f 7f80eeb6ec102c08496f7e9e6
  c38bc8a42d1a61686d6f541e6 21c9014ce3911017d0d5a50ef 033e80d5e0401b1fdee105ff8 4e30f9b814816c7ead6019d40
  ba3ed708cd8395792d6821fd8 363ab04902c037ff9fe0287d8 53a418847a24266fc86f4492e 8151b007203a531fc81784fde
  f24f1eea3e1320093d70be418 8c1926b10d625f7e29801a218 72cf1f570319bc0f9afea20e8 53ce1f57c351bd085efd860ef
  438f1e13c1483d085cef460cb b434f35881c79811322829f98 3c10e6d01856cec6a3096803c 3c50e4923816ced6b398a80d8
  fb9691001ea432c066ad74498 403ac9809d80d1e6982411fd1 bca1c7580cc7a060320c32f98 ab97d004213a1520742f64b36
  1bd349c4fe0c93e90ad2c7827 73e41f400309bd0fdf3eaf0c8 efa418b46d26640068e776026 53c02f52c34d9d085f3f860c2
  b56e80b72c1a7bd8691fbefc7 423a08a47f1093d84ee314f60 203a08a4df10931ecacd34ff0 9c7446f21d49eee6b30ae872f
  688b80693df840f81cdcf36b7 5bf30080e2a89317863ec3e17 7746081ee019a90fddf5a40cf 21c3110fe0bd94085837a50ef
  a504b01c17833e07f1090cf30 9c40f71b1d352ee6b10aeb73f 608149693d5440fe9ccef26b7 184017021f3732c79012e371f
  47c02e1be2bc081f89f4c9027 57402f66207c139fcffb9e8c7 c83ae9b08d825f792dc019ed8 8014b0fd1c43f807f2030cf30
  8831e1f918c7ece1330418f98 903062f91d7dcae1320a6872f 60334944e2289317c42e67617 414a385dc218bd085df18d0a8
  c22a69b5ed708bf86ee31c120 8405d56de532d62063851c8e0 9c7472e31d49e6e1330ae072f 73c3094d239113085effa60e0
`.trim().split(/\s+/).map((row) => BigInt(`0x${row}`));

export const fits = (i: number, j: number) => ((FITS[i] >> BigInt(j)) & 1n) === 1n;
