/**
 * Volcano Rescue's bilingual narration lines.
 *
 * Every line is spoken through the platform guide and never drawn on the
 * canvas (BR-RESCUE-19); each carries display text plus Vietnamese mother
 * text, and `keyWords` only references the six shared lexicon IDs so helper
 * mode embeds the words the child is collecting. The word-card lines and the
 * word-moment table live in `moments.ts`.
 */

import type { GuideLine } from '../../../platform/contract';

const authoredLines = {
  // Chapter 1 — the mountain wakes (village).
  ch1Arrival: { display: 'Here is Làng Núi! Today is the festival day.', mother: 'Đây là Làng Núi! Hôm nay là ngày lễ hội.' },
  ch1TalkPrompt: {
    display: 'Tap the button to talk to Ông Tám.',
    mother: 'Bé chạm nút để nói chuyện với Ông Tám nhé.',
    repeat: { display: 'Tap the button.', mother: 'Bé chạm nút nhé.' },
  },
  ongTamRequest: { display: 'The deer and the rabbit are stuck up the slope. Please bring them home!', mother: 'Nai và thỏ đang bị kẹt trên sườn núi. Bé đưa các bạn ấy về nhé!' },
  ch1RumblePrompt: {
    display: 'Tap the mountain and feel the rumble.',
    mother: 'Bé chạm vào núi và cảm nhận tiếng ầm ầm nhé.',
    repeat: { display: 'Tap the mountain.', mother: 'Chạm vào núi nhé.' },
  },
  ch1Eruption: {
    display: 'The blast woke the mountain, and trapped gas pushed the lava up.',
    mother: 'Vụ nổ đánh thức ngọn núi, và khí bị nhốt bên trong đẩy dung nham trào lên.',
    keyWords: ['lava'],
  },
  ch1CrossingPrompt: {
    display: 'Hold the pad and walk across the log. The animals will follow!',
    mother: 'Bé giữ nút và đi qua khúc gỗ. Các bạn thú sẽ đi theo!',
    repeat: { display: 'Hold the pad to walk.', mother: 'Giữ nút để đi nhé.' },
  },
  ch1Rescue: { display: 'The animals are safe! And the cart is ready to ride.', mother: 'Các bạn thú an toàn rồi! Xe ngựa cũng sẵn sàng để đi.' },
  ch1CartPrompt: {
    display: 'Tap the cart to ride to the repair station.',
    mother: 'Bé chạm vào xe ngựa để đi đến trạm sửa chữa nhé.',
    repeat: { display: 'Tap the cart.', mother: 'Chạm vào xe ngựa nhé.' },
  },
  cartRide: { display: 'Up the hill we go! The cart is rolling to the repair station.', mother: 'Lên đồi thôi! Xe ngựa đang lăn bánh đến trạm sửa chữa.' },

  // Chapter 2 — the broken fire truck (repair station).
  ch2Arrival: { display: 'Bác Thợ Máy is here beside the broken fire truck.', mother: 'Bác Thợ Máy đang ở đây, bên chiếc xe cứu hỏa bị hỏng.' },
  ch2CollectPrompt: { display: 'Walk the trail and collect the truck parts.', mother: 'Bé đi dọc theo lối và nhặt các bộ phận của xe nhé.' },
  ch2WrenchPrompt: {
    display: 'Find the wrench. It opens the toolbox with the pump!',
    mother: 'Bé tìm chiếc cờ lê. Nó mở hộp dụng cụ có máy bơm!',
    repeat: { display: 'Find the wrench.', mother: 'Tìm chiếc cờ lê nhé.' },
  },
  ch2AssemblyPrompt: {
    display: 'Drag each part onto its glowing spot.',
    mother: 'Bé kéo từng bộ phận vào chỗ sáng lên nhé.',
    repeat: { display: 'Drag the part to the glow.', mother: 'Kéo bộ phận vào chỗ sáng nhé.' },
  },
  ch2HosePrompt: {
    display: 'Drag the hose to the water tower.',
    mother: 'Bé kéo ống dẫn đến tháp nước nhé.',
    repeat: { display: 'The hose goes to the tower.', mother: 'Ống dẫn nối với tháp nước nhé.' },
  },
  ch2Fill: { display: 'The water is flowing from the tower into the tank!', mother: 'Nước đang chảy từ tháp vào bồn chứa!', keyWords: ['hose'] },
  ch2PumpPrompt: {
    display: 'Tap the pump to push the water in.',
    mother: 'Bé chạm vào máy bơm để đẩy nước vào nhé.',
    repeat: { display: 'Tap the pump.', mother: 'Chạm máy bơm nhé.' },
  },
  ch2TruckReady: {
    display: 'The truck is ready! Tap it to roll out.',
    mother: 'Xe cứu hỏa sẵn sàng rồi! Bé chạm để xe lăn bánh nhé.',
    keyWords: ['wheel'],
    repeat: { display: 'Tap the truck.', mother: 'Chạm vào xe cứu hỏa nhé.' },
  },
  truckDrive: { display: 'The truck is rolling to the lava front!', mother: 'Xe cứu hỏa đang lăn bánh về phía dòng dung nham!' },

  // Chapter 3 — the big spray (lava front).
  ch3Arrival: { display: 'The lava is waiting at the safe line. Your truck can stop it!', mother: 'Dung nham đang chờ ở vạch an toàn. Xe của bé có thể chặn nó!' },
  ch3AimPrompt: {
    display: 'Tap the lava to aim the spray at it.',
    mother: 'Bé chạm vào dung nham để nhắm tia nước nhé.',
    repeat: { display: 'Tap the lava.', mother: 'Chạm vào dung nham nhé.' },
  },
  ch3SprayPrompt: {
    display: 'Hold the spray and cool the lava!',
    mother: 'Bé giữ nút xịt nước và làm nguội dung nham nhé!',
    repeat: { display: 'Hold the spray.', mother: 'Giữ nút xịt nhé.' },
  },
  ch3RoundOne: { display: 'The lava darkened and steamed!', mother: 'Dung nham sẫm lại và bốc hơi rồi!', keyWords: ['steam', 'cool'] },
  ch3RoundTwo: { display: 'The lava is crusting over like a shell!', mother: 'Dung nham đang đóng vỏ cứng như một chiếc vỏ sò!' },
  ch3Stop: { display: 'The flow stopped! The lava cooled into rock.', mother: 'Dòng dung nham dừng lại! Nó nguội và thành đá.', keyWords: ['cool'] },
  ch3RefillPrompt: {
    display: 'Pump the handle five times to refill the tank.',
    mother: 'Bé bơm tay năm lần để đổ đầy bồn nước nhé.',
    repeat: { display: 'Pump five times.', mother: 'Bơm năm lần nhé.' },
  },
  ch3RefillDone: { display: 'The tank is full again!', mother: 'Bồn nước lại đầy rồi!' },

  // The celebration.
  celebrationBread: { display: 'Cô Lan brings festival bread for everyone!', mother: 'Cô Lan mang bánh lễ hội cho mọi người!' },
  celebrationAnimals: { display: 'The animals are home, nuzzling you to say thank you!', mother: 'Các bạn thú đã về nhà, cọ mũi cảm ơn bé!' },
  celebrationApology: { display: 'Bác Chũi says sorry and plants new trees on the slope.', mother: 'Bác Chũi xin lỗi và trồng cây mới trên sườn núi.' },
  celebrationBadge: { display: 'You are the Village Hero! Here is your badge and the mountain flower.', mother: 'Bé là Người Hùng Của Làng! Đây là huy hiệu và bông hoa núi của bé.' },
  replayPrompt: {
    display: 'Tap the badge to play the story again!',
    mother: 'Bé chạm vào huy hiệu để chơi lại câu chuyện nhé!',
    repeat: { display: 'Play the story again.', mother: 'Chơi lại câu chuyện nhé.' },
  },

  // Recap gate and no-fail re-prompts.
  recapIntro: {
    display: 'Your story is waiting. Shall we keep going?',
    mother: 'Câu chuyện của bé đang chờ. Mình đi tiếp nhé?',
    repeat: { display: "Let's keep going!", mother: 'Mình đi tiếp nhé!' },
  },
  recapContinue: { display: 'Tap the picture to continue.', mother: 'Bé chạm vào bức tranh để tiếp tục nhé.' },
  continueStory: { display: 'Tap the button to see what happens next.', mother: 'Bé chạm nút để xem chuyện gì xảy ra tiếp nhé.' },
  wrongPart: {
    display: 'That part wants its own glowing spot. Try again!',
    mother: 'Bộ phận này cần đúng chỗ sáng của nó. Bé thử lại nhé!',
    repeat: { display: 'Try the glowing spot.', mother: 'Thử chỗ sáng nhé.' },
  },
  sprayTooSoon: { display: 'The tank is empty. Pump the handle first!', mother: 'Bồn nước cạn rồi. Bé bơm tay trước nhé!' },

  // The three quest-scroll goals, re-spoken when the scroll is tapped.
  questAnimals: { display: 'Rescue the animals!', mother: 'Cứu các bạn thú!' },
  questTruck: { display: 'Fix the fire truck!', mother: 'Sửa xe cứu hỏa!' },
  questLava: { display: 'Cool the lava!', mother: 'Làm nguội dung nham!' },
} satisfies Record<string, GuideLine>;

/** A keyed line the story machine, guide steps, or recap may present. */
export type RescueLineId = keyof typeof authoredLines;

/**
 * Every keyed line, widened to `GuideLine` so optional fields are readable
 * while the keys stay the authored literal union.
 */
export const RESCUE_LINES: Readonly<Record<RescueLineId, GuideLine>> = authoredLines;