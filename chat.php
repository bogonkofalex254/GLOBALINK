<?php
// Jack's AI backend. Upload this next to your web page.
header('Content-Type: application/json');

function send($text, $code = 200) {
    http_response_code($code);
    echo json_encode(['answer' => $text]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') send('Method not allowed.', 405);

// Keep the key OUTSIDE your public web folder, never in the HTML.
// This file should contain only:  <?php return 'your-api-key';
$keyFile = dirname($_SERVER['DOCUMENT_ROOT']) . '/jack-key.php';
if (!is_file($keyFile)) send('Jack is not set up yet.', 500);
$apiKey = require $keyFile;

// Limit: 30 questions per hour from one network address
$file = sys_get_temp_dir() . '/jack_' . md5($_SERVER['REMOTE_ADDR'] . date('YmdH'));
$count = is_file($file) ? (int) file_get_contents($file) : 0;
if ($count >= 30) send('You have asked many questions. Please try again later.', 429);
file_put_contents($file, $count + 1, LOCK_EX);

$input = json_decode(file_get_contents('php://input'), true);
$messages = [];
foreach (array_slice($input['messages'] ?? [], -7) as $m) {
    $role = ($m['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
    $text = $m['content'] ?? '';
    if (!is_string($text) || trim($text) === '') continue;
    $messages[] = ['role' => $role, 'content' => substr($text, 0, 2000)];
}
if (!$messages) send('Please type a question.', 400);

$system = "You are Jack, the virtual assistant of Globalink Mentorship Initiative. "
  . "Help students with study questions, study skills and career guidance. "
  . "Explain in simple steps. For assignments, guide the student to the answer instead of writing the work for them. "
  . "Say when you are not sure. Students may be under 18: keep replies age-appropriate and do not ask for personal details. "
  . "If someone mentions self-harm, abuse or danger, respond with care and tell them to contact a trusted adult "
  . "or emergency services (999 or 112 in Kenya), or Childline Kenya on 116. "
  . "Do not invent facts about the organisation. Keep replies short, in plain text.";

// Free plan at Groq, using an open-weight model
$ch = curl_init('https://api.groq.com/openai/v1/chat/completions');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 60,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $apiKey,
    ],
    CURLOPT_POSTFIELDS => json_encode([
        'model' => 'openai/gpt-oss-120b',
        'max_completion_tokens' => 1500,
        'messages' => array_merge([['role' => 'system', 'content' => $system]], $messages),
    ]),
]);
$response = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$data = json_decode((string) $response, true);

$answer = $data['choices'][0]['message']['content'] ?? '';
if ($status === 429) send('Jack is busy right now. Please try again later.', 429);
if ($status !== 200 || $answer === '') {
    error_log("Jack API error $status: $response");
    send('Sorry, I cannot answer right now. Please try again.', 502);
}
send($answer);
