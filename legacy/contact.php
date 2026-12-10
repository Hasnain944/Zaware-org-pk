<?php
/* ===========================================================
   Zaware contact form handler (works on Hostinger PHP hosting)
   EDIT THE TWO LINES BELOW:
   - TO_EMAIL:   where enquiries should arrive
   - FROM_EMAIL: an email address on YOUR domain (create it in
                 Hostinger > Emails), e.g. no-reply@yourdomain.com
   =========================================================== */
const TO_EMAIL   = 'info@zaware.org';
const FROM_EMAIL = 'no-reply@zaware.org';
const SITE_NAME  = 'Zaware Website';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function reply(int $code, array $data): void { http_response_code($code); echo json_encode($data); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') reply(405, ['ok' => false, 'error' => 'Method not allowed.']);

// Spam trap: real visitors never fill the hidden "website" field
if (!empty($_POST['website'])) reply(200, ['ok' => true]);

// Simple rate limit: one message per 30 seconds per visitor
session_start();
if (isset($_SESSION['last_send']) && time() - $_SESSION['last_send'] < 30) {
  reply(429, ['ok' => false, 'error' => 'Please wait a moment before sending another message.']);
}

$clean = fn($v, $max) => trim(mb_substr(str_replace(["\r", "\n"], ' ', strip_tags((string)($v ?? ''))), 0, $max));
$name    = $clean($_POST['name'] ?? '', 100);
$email   = trim((string)($_POST['email'] ?? ''));
$topic   = $clean($_POST['topic'] ?? 'General', 60);
$message = trim(mb_substr(strip_tags((string)($_POST['message'] ?? '')), 0, 5000));

if ($name === '' || $message === '')                 reply(422, ['ok' => false, 'error' => 'Please fill in your name and message.']);
if (!filter_var($email, FILTER_VALIDATE_EMAIL))     reply(422, ['ok' => false, 'error' => 'Please enter a valid email address.']);

$subject = '=?UTF-8?B?' . base64_encode("New enquiry: $topic — $name") . '?=';
$body = "New message from the " . SITE_NAME . "\n\n"
      . "Name:    $name\n"
      . "Email:   $email\n"
      . "Topic:   $topic\n"
      . "Time:    " . date('Y-m-d H:i') . "\n\n"
      . "Message:\n$message\n";
$headers = [
  'From: ' . SITE_NAME . ' <' . FROM_EMAIL . '>',
  'Reply-To: ' . $name . ' <' . $email . '>',
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
];

if (@mail(TO_EMAIL, $subject, $body, implode("\r\n", $headers), '-f' . FROM_EMAIL)) {
  $_SESSION['last_send'] = time();
  reply(200, ['ok' => true]);
}
reply(500, ['ok' => false, 'error' => 'Sorry, the message could not be sent right now. Please email us directly.']);
