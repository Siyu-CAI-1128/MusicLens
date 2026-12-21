"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.traits = exports.names = exports.questions = void 0;
exports.scoreQuiz = scoreQuiz;
// Three votes per dimension. Each pair is Chinese / English.
exports.questions = [
    ['通勤路上，你先点开什么？', 'First tap on your commute?', '本周新发行', 'New releases', '收藏夹里的老朋友', 'Saved favourites'],
    ['一首歌让你停下脚步的是？', 'What stops you in your tracks?', '一句像在写我的歌词', 'A line that feels personal', '一段特别的鼓点', 'An unusual drum fill'],
    ['抢到两张演出票，你会？', 'You get two gig tickets. What next?', '马上约朋友', 'Text a friend immediately', '先自己听完演出歌单', 'Listen through the setlist alone first'],
    ['周末收拾房间，想听哪种？', 'Soundtrack for a weekend tidy-up?', '能跟着跳的快歌', 'Something to dance to', '慢慢铺开的旋律', 'A slow unfolding melody'],
    ['音乐节两个舞台同时开唱，你去哪边？', 'Two stages at once. Which one?', '会唱每一句的乐队', 'A band I know by heart', '路过时被吸引的小舞台', 'A small stage that caught my ear'],
    ['回忆昨晚的现场，你先想起什么？', 'What stayed with you after the show?', '贝斯震到胸口的那一刻', 'The bass hitting my chest', '全场唱起的那句话', 'The line everyone sang'],
    ['凌晨发现一首好歌，你会？', 'A great song at midnight. What now?', '戴好耳机再听一遍', 'Headphones on for another spin', '发给一定会喜欢它的人', 'Send it to someone who would love it'],
    ['忙了一天，哪种开场更合适？', 'After a busy day, which opening fits?', '几声轻轻的钢琴', 'A few soft piano notes', '直接进副歌', 'Straight to the chorus'],
    ['朋友把手机递给你点歌，你选？', 'A friend hands you the queue. You pick…', '最近挖到的冷门单曲', 'A recent hidden gem', '每次聚会都要放的歌', 'A reliable party favourite'],
    ['听一首外语歌时，你更好奇？', 'A song in another language makes you curious about…', '歌词翻译', 'The meaning of the words', '编曲里用了什么乐器', 'The instruments in the mix'],
    ['旅行回来，你会怎样保存那几首歌？', 'How do you keep the soundtrack of a trip?', '做一张共享歌单', 'Make a shared playlist', '留在自己的旅行日记里', 'Save it in a private travel diary'],
    ['如果给今晚的生活配乐，你想要？', 'What should tonight sound like?', '鼓点密集的返场', 'A drum-heavy encore', '安静绵长的尾奏', 'A gentle, lingering outro'],
];
exports.names = [
    ['念旧的猫咪', 'Nostalgic Cat'], ['活力满满的仓鼠', 'Energetic Hamster'],
    ['温厚的棕熊', 'Gentle Bear'], ['热情的小狗', 'Enthusiastic Pup'],
    ['多愁善感的白兔', 'Sentimental Rabbit'], ['慢热的刺猬', 'Shy Hedgehog'],
    ['默契的小狐狸', 'Attuned Fox'], ['开朗的金丝雀', 'Cheerful Canary'],
    ['爱幻想的蓝鲸', 'Dreamy Whale'], ['敏锐的黑豹', 'Perceptive Panther'],
    ['浪漫的海豹', 'Romantic Seal'], ['自由的小鹿', 'Free-Spirited Deer'],
    ['细腻的猫头鹰', 'Sensitive Owl'], ['洒脱的小马', 'Carefree Pony'],
    ['贴心的白鸽', 'Thoughtful Dove'], ['好奇的小熊猫', 'Curious Red Panda'],
];
function scoreQuiz(answers) {
    if (answers.length !== 12 || answers.some(a => a !== 0 && a !== 1))
        throw new Error('Incomplete quiz');
    const votes = [0, 0, 0, 0];
    answers.forEach((a, i) => { if (a === (i >= 4 && i < 8 ? 1 : 0))
        votes[i % 4]++; });
    return { votes, id: votes.reduce((n, v) => 2 * n + Number(v >= 2), 0) };
}
exports.traits = [
    [['重温', 'Revisit', '熟悉的前奏一响，你就能回到某个具体的日子。', 'A familiar intro brings back a particular day.'], ['探索', 'Explore', '你愿意为一段陌生的旋律改变原定路线。', 'An unfamiliar melody can change your plans.']],
    [['音色', 'Sound', '别人还没记住歌名，你已经听见了藏在后面的贝斯。', 'You notice the bass line before you learn the title.'], ['歌词', 'Lyrics', '有些说不出口的话，你会在歌词里找到。', 'Lyrics give words to things you find hard to say.']],
    [['独享', 'Solo', '戴上耳机，是你给自己留的一段私人时间。', 'Headphones carve out a moment of your own.'], ['分享', 'Share', '听到一首好歌，你会想到一个适合听它的人。', 'A good song brings someone to mind.']],
    [['舒缓', 'Gentle', '你喜欢让一首歌慢慢走到尾声。', 'You like to let the last note linger.'], ['律动', 'Energy', '遇到喜欢的节拍，脚尖总比你先反应。', 'Your feet recognise a good beat before you do.']],
];
