// ============================================
// EnglishMaster — Built-in Data (Words + Phrases)
// ============================================

/**
 * Vocabulary: words + phrases, organized by category and level
 * Each item: id, en (English), phonetic, meaning (Chinese), example, type ('word'|'phrase')
 */
export const vocabulary = {
  beginner: [
    // --- Words ---
    { id: 'b1', en: 'apple', phonetic: '/ˈæp.əl/', meaning: '苹果', example: 'I eat an apple every day.', type: 'word' },
    { id: 'b2', en: 'book', phonetic: '/bʊk/', meaning: '书', example: 'She is reading a book about history.', type: 'word' },
    { id: 'b3', en: 'happy', phonetic: '/ˈhæp.i/', meaning: '快乐的', example: 'The children are very happy today.', type: 'word' },
    { id: 'b4', en: 'run', phonetic: '/rʌn/', meaning: '跑', example: 'He likes to run in the morning.', type: 'word' },
    { id: 'b5', en: 'water', phonetic: '/ˈwɔː.tər/', meaning: '水', example: 'Please drink more water.', type: 'word' },
    { id: 'b6', en: 'friend', phonetic: '/frend/', meaning: '朋友', example: 'She is my best friend.', type: 'word' },
    { id: 'b7', en: 'school', phonetic: '/skuːl/', meaning: '学校', example: 'I go to school by bus.', type: 'word' },
    { id: 'b8', en: 'beautiful', phonetic: '/ˈbjuː.tɪ.fəl/', meaning: '美丽的', example: 'What a beautiful sunset!', type: 'word' },
    { id: 'b9', en: 'family', phonetic: '/ˈfæm.əl.i/', meaning: '家庭', example: 'I love my family very much.', type: 'word' },
    { id: 'b10', en: 'weather', phonetic: '/ˈweð.ər/', meaning: '天气', example: 'The weather is nice today.', type: 'word' },
    { id: 'b11', en: 'morning', phonetic: '/ˈmɔːr.nɪŋ/', meaning: '早晨', example: 'Good morning! How are you?', type: 'word' },
    { id: 'b12', en: 'music', phonetic: '/ˈmjuː.zɪk/', meaning: '音乐', example: 'I like listening to music.', type: 'word' },
    { id: 'b13', en: 'garden', phonetic: '/ˈɡɑːr.dən/', meaning: '花园', example: 'There are many flowers in the garden.', type: 'word' },
    { id: 'b14', en: 'travel', phonetic: '/ˈtræv.əl/', meaning: '旅行', example: 'I love to travel to new places.', type: 'word' },
    { id: 'b15', en: 'kitchen', phonetic: '/ˈkɪtʃ.ən/', meaning: '厨房', example: 'She is cooking in the kitchen.', type: 'word' },
    // --- Phrases ---
    { id: 'bp1', en: 'good morning', phonetic: '/ɡʊd ˈmɔːr.nɪŋ/', meaning: '早上好', example: 'Good morning! Did you sleep well?', type: 'phrase' },
    { id: 'bp2', en: 'thank you', phonetic: '/θæŋk juː/', meaning: '谢谢你', example: 'Thank you for your help.', type: 'phrase' },
    { id: 'bp3', en: 'excuse me', phonetic: '/ɪkˈskjuːz miː/', meaning: '打扰一下；对不起', example: 'Excuse me, where is the station?', type: 'phrase' },
    { id: 'bp4', en: 'how are you', phonetic: '/haʊ ɑːr juː/', meaning: '你好吗', example: 'Hi! How are you doing today?', type: 'phrase' },
    { id: 'bp5', en: 'nice to meet you', phonetic: '/naɪs tuː miːt juː/', meaning: '很高兴认识你', example: 'Nice to meet you, my name is Li.', type: 'phrase' },
    { id: 'bp6', en: 'see you later', phonetic: '/siː juː ˈleɪ.tər/', meaning: '回头见', example: 'I have to go now. See you later!', type: 'phrase' },
    { id: 'bp7', en: 'I don\'t understand', phonetic: '/aɪ doʊnt ˌʌn.dərˈstænd/', meaning: '我不明白', example: 'Sorry, I don\'t understand. Could you repeat?', type: 'phrase' },
    { id: 'bp8', en: 'no problem', phonetic: '/noʊ ˈprɑː.bləm/', meaning: '没问题', example: 'No problem, I\'ll help you with that.', type: 'phrase' },
  ],
  intermediate: [
    // --- Words ---
    { id: 'i1', en: 'accomplish', phonetic: '/əˈkɑːm.plɪʃ/', meaning: '完成；实现', example: 'She accomplished all her goals this year.', type: 'word' },
    { id: 'i2', en: 'brilliant', phonetic: '/ˈbrɪl.jənt/', meaning: '杰出的；辉煌的', example: 'He came up with a brilliant idea.', type: 'word' },
    { id: 'i3', en: 'consequence', phonetic: '/ˈkɑːn.sə.kwens/', meaning: '结果；后果', example: 'Every action has its consequences.', type: 'word' },
    { id: 'i4', en: 'enthusiasm', phonetic: '/ɪnˈθuː.zi.æz.əm/', meaning: '热情；热忱', example: 'Her enthusiasm for learning is inspiring.', type: 'word' },
    { id: 'i5', en: 'genuine', phonetic: '/ˈdʒen.ju.ɪn/', meaning: '真正的；真诚的', example: 'She gave a genuine smile.', type: 'word' },
    { id: 'i6', en: 'hesitate', phonetic: '/ˈhez.ɪ.teɪt/', meaning: '犹豫', example: 'Don\'t hesitate to ask for help.', type: 'word' },
    { id: 'i7', en: 'influence', phonetic: '/ˈɪn.flu.əns/', meaning: '影响', example: 'Music has a strong influence on my mood.', type: 'word' },
    { id: 'i8', en: 'knowledge', phonetic: '/ˈnɑː.lɪdʒ/', meaning: '知识', example: 'Knowledge is power.', type: 'word' },
    { id: 'i9', en: 'opportunity', phonetic: '/ˌɑː.pərˈtuː.nə.t̬i/', meaning: '机会', example: 'This is a great opportunity for growth.', type: 'word' },
    { id: 'i10', en: 'significant', phonetic: '/sɪɡˈnɪf.ɪ.kənt/', meaning: '重要的；显著的', example: 'There has been a significant improvement.', type: 'word' },
    { id: 'i11', en: 'efficient', phonetic: '/ɪˈfɪʃ.ənt/', meaning: '高效的', example: 'This new system is much more efficient.', type: 'word' },
    { id: 'i12', en: 'reliable', phonetic: '/rɪˈlaɪ.ə.bəl/', meaning: '可靠的', example: 'He is a very reliable person.', type: 'word' },
    { id: 'i13', en: 'maintain', phonetic: '/meɪnˈteɪn/', meaning: '维持；保养', example: 'It\'s important to maintain good health.', type: 'word' },
    { id: 'i14', en: 'perspective', phonetic: '/pərˈspek.tɪv/', meaning: '角度；观点', example: 'Try to see it from a different perspective.', type: 'word' },
    { id: 'i15', en: 'determine', phonetic: '/dɪˈtɜːr.mɪn/', meaning: '决定；确定', example: 'We need to determine the cause of the problem.', type: 'word' },
    // --- Phrases ---
    { id: 'ip1', en: 'as a matter of fact', phonetic: '/æz ə ˈmæt.ər əv fækt/', meaning: '事实上', example: 'As a matter of fact, I\'ve been there before.', type: 'phrase' },
    { id: 'ip2', en: 'come up with', phonetic: '/kʌm ʌp wɪð/', meaning: '想出；提出', example: 'She came up with a creative solution.', type: 'phrase' },
    { id: 'ip3', en: 'look forward to', phonetic: '/lʊk ˈfɔːr.wərd tuː/', meaning: '期待', example: 'I look forward to hearing from you.', type: 'phrase' },
    { id: 'ip4', en: 'make sense', phonetic: '/meɪk sens/', meaning: '有道理；讲得通', example: 'That explanation makes sense.', type: 'phrase' },
    { id: 'ip5', en: 'take into account', phonetic: '/teɪk ˈɪn.tuː əˈkaʊnt/', meaning: '考虑到；顾及', example: 'We should take into account all the risks.', type: 'phrase' },
    { id: 'ip6', en: 'in the long run', phonetic: '/ɪn ðə lɔːŋ rʌn/', meaning: '从长远来看', example: 'In the long run, education pays off.', type: 'phrase' },
    { id: 'ip7', en: 'keep in mind', phonetic: '/kiːp ɪn maɪnd/', meaning: '记住；牢记', example: 'Keep in mind that the deadline is Friday.', type: 'phrase' },
    { id: 'ip8', en: 'figure out', phonetic: '/ˈfɪɡ.jər aʊt/', meaning: '弄明白；想出', example: 'I need to figure out this math problem.', type: 'phrase' },
  ],
  advanced: [
    // --- Words ---
    { id: 'a1', en: 'ambiguous', phonetic: '/æmˈbɪɡ.ju.əs/', meaning: '模棱两可的', example: 'The statement was deliberately ambiguous.', type: 'word' },
    { id: 'a2', en: 'contemplate', phonetic: '/ˈkɑːn.təm.pleɪt/', meaning: '沉思；考虑', example: 'She sat quietly, contemplating her future.', type: 'word' },
    { id: 'a3', en: 'eloquent', phonetic: '/ˈel.ə.kwənt/', meaning: '雄辩的', example: 'She gave an eloquent speech.', type: 'word' },
    { id: 'a4', en: 'inevitable', phonetic: '/ɪˈnev.ɪ.t̬ə.bəl/', meaning: '不可避免的', example: 'Change is inevitable in every industry.', type: 'word' },
    { id: 'a5', en: 'meticulous', phonetic: '/məˈtɪk.jə.ləs/', meaning: '一丝不苟的', example: 'She is meticulous in her research.', type: 'word' },
    { id: 'a6', en: 'paradigm', phonetic: '/ˈper.ə.daɪm/', meaning: '范式；典范', example: 'This discovery led to a paradigm shift.', type: 'word' },
    { id: 'a7', en: 'resilient', phonetic: '/rɪˈzɪl.jənt/', meaning: '坚韧的', example: 'Children are remarkably resilient.', type: 'word' },
    { id: 'a8', en: 'ubiquitous', phonetic: '/juːˈbɪk.wɪ.t̬əs/', meaning: '无处不在的', example: 'Smartphones have become ubiquitous.', type: 'word' },
    { id: 'a9', en: 'pragmatic', phonetic: '/præɡˈmæt.ɪk/', meaning: '务实的', example: 'We need a pragmatic approach to this issue.', type: 'word' },
    { id: 'a10', en: 'ephemeral', phonetic: '/ɪˈfem.ər.əl/', meaning: '短暂的', example: 'Fame can be ephemeral.', type: 'word' },
    { id: 'a11', en: 'scrutinize', phonetic: '/ˈskruː.tən.aɪz/', meaning: '仔细审查', example: 'The committee will scrutinize the proposal.', type: 'word' },
    { id: 'a12', en: 'exacerbate', phonetic: '/ɪɡˈzæs.ər.beɪt/', meaning: '加剧；恶化', example: 'The drought exacerbated the food crisis.', type: 'word' },
    // --- Phrases ---
    { id: 'ap1', en: 'a blessing in disguise', phonetic: '/ə ˈbles.ɪŋ ɪn dɪsˈɡaɪz/', meaning: '因祸得福；塞翁失马', example: 'Losing that job was a blessing in disguise.', type: 'phrase' },
    { id: 'ap2', en: 'bite the bullet', phonetic: '/baɪt ðə ˈbʊl.ɪt/', meaning: '硬着头皮做；咬牙挺住', example: 'I decided to bite the bullet and ask for a raise.', type: 'phrase' },
    { id: 'ap3', en: 'the tip of the iceberg', phonetic: '/ðə tɪp əv ðə ˈaɪs.bɜːrɡ/', meaning: '冰山一角', example: 'This scandal is just the tip of the iceberg.', type: 'phrase' },
    { id: 'ap4', en: 'burn the midnight oil', phonetic: '/bɜːrn ðə ˈmɪd.naɪt ɔɪl/', meaning: '挑灯夜战；熬夜', example: 'She burned the midnight oil to finish her thesis.', type: 'phrase' },
    { id: 'ap5', en: 'break new ground', phonetic: '/breɪk nuː ɡraʊnd/', meaning: '开辟新领域；创新', example: 'This research breaks new ground in AI.', type: 'phrase' },
    { id: 'ap6', en: 'on the same page', phonetic: '/ɑːn ðə seɪm peɪdʒ/', meaning: '意见一致；达成共识', example: 'Let\'s make sure we\'re on the same page.', type: 'phrase' },
    { id: 'ap7', en: 'think outside the box', phonetic: '/θɪŋk ˌaʊt.saɪd ðə bɑːks/', meaning: '跳出框架思考', example: 'We need to think outside the box to solve this.', type: 'phrase' },
    { id: 'ap8', en: 'hit the nail on the head', phonetic: '/hɪt ðə neɪl ɑːn ðə hed/', meaning: '一针见血；说得对', example: 'You hit the nail on the head with that analysis.', type: 'phrase' },
  ]
};

/**
 * Motivational quotes for dashboard
 */
export const motivationalQuotes = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'A different language is a different vision of life.', author: 'Federico Fellini' },
  { text: 'One language sets you in a corridor for life. Two languages open every door along the way.', author: 'Frank Smith' },
  { text: 'Learning is a treasure that will follow its owner everywhere.', author: 'Chinese Proverb' },
  { text: 'The limits of my language mean the limits of my world.', author: 'Ludwig Wittgenstein' },
  { text: 'To have another language is to possess a second soul.', author: 'Charlemagne' },
];

/** Get all words as flat array */
export function getAllItems() {
  return [...vocabulary.beginner, ...vocabulary.intermediate, ...vocabulary.advanced];
}
