// Each entry is a line the player can speak, never a guardian type.
export const firstReplies = [
  'Someone brave and confident.', 'Someone free and creative.',
  'Someone loved and understood.', 'I’m still figuring it out.'
];
const meaningBranches = [
  ['When would you most like to feel brave?', ['When I speak up.', 'When I try something new.', 'When I choose my own path.', 'When I need to ask for help.']],
  ['What would you make if you had a little room to create?', ['A world on paper.', 'Something I could wear.', 'Time to experiment.', 'Music for a quiet evening.']],
  ['What would being understood feel like?', ['Being heard all the way through.', 'Sharing what I love.', 'Feeling at home with someone.', 'Being able to disagree and still feel close.']]
];
const replies = {
  aspiration:firstReplies,
  curiosity:['Making something by hand.', 'Learning about someone’s world.', 'Wandering somewhere new.', 'Trying a game with a friend.'],
  meaning:['It feels like my own choice.', 'I want to share it with someone.', 'I feel curious about it.', 'It would let me help someone else.'],
  distance:['Time is hard to find.', 'There’s a practical cost.', 'I’m unsure where to begin.', 'I have room to try.'],
  acceptance:['My curiosity.', 'My careful pace.', 'My unfinished ideas.', 'My sense of humour.'],
  inner:['I wish to keep exploring.', 'I wish to make space for my own voice.', 'I wish to stay open to others.', 'I wish to give myself time.'],
  ownership:['I want to try it for myself.', 'I’m still sorting that out.', 'I want something different.', 'Part of it fits, but I want my own pace.'],
  reflection:['I want someone to share the first attempt with.', 'I want to take one small step.', 'I want to keep this wish.', 'I want to leave the ending open.']
};
export function withReplies(topic,text,turns) {
  const last=turns.at(-1)?.answer || '';
  const branch=meaningBranches[firstReplies.indexOf(last)];
  if(topic==='meaning' && branch) return {topic,text:branch[0],choices:branch[1]};
  if(topic==='acceptance' && /cost|time is hard/i.test(last)) {
    return {topic,text:'While you work around that, what part of yourself would you like to keep close?',choices:['My resourcefulness.', 'The pace that works for me.', 'My willingness to ask for help.', 'My playful side.']};
  }
  if(topic==='distance' && /paper|wear|experiment/.test(last)) {
    return {topic,text:'What would help you try making it?',choices:['Time for a first sketch.', 'Materials I can afford.', 'Someone to try it with.', 'A quiet place to work.']};
  }
  return {topic,text,choices:replies[topic]};
}
