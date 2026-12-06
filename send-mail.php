<?php
/**
 * Blackroc Agency — Hostinger SMTP Form Handler
 * Handles JSON POST submissions from Homepage, Contact Page, Exit-Intent, and 5-Step Quote Wizard.
 */

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

// Hostinger SMTP Credentials
define('SMTP_HOST', 'smtp.hostinger.com');
define('SMTP_PORT', 465); // SSL (465) with automatic TLS (587) fallback if needed
define('SMTP_USER', 'info@blackrocagency.co.uk');
define('SMTP_PASS', 'Blackrocagency.co.uk.412');
define('MAIL_FROM_NAME', 'Blackroc Agency');
define('MAIL_TO', 'info@blackrocagency.co.uk');

function clean_header($str) {
    return trim(str_replace(["\r", "\n", "%0a", "%0d"], '', (string)$str));
}

function clean_text($str) {
    return trim(strip_tags((string)$str));
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot check
if (!empty($data['website_honeypot'])) {
    echo json_encode(['ok' => true, 'message' => 'Thank you!']);
    exit;
}

$source   = clean_text($data['source'] ?? 'Website Enquiry');
$name     = clean_text($data['name'] ?? '');
$email    = clean_header($data['email'] ?? '');
$phone    = clean_text($data['phone'] ?? '');
$company  = clean_text($data['company'] ?? '');
$website  = clean_text($data['website'] ?? '');
$service  = clean_text($data['service'] ?? '');
$budget   = clean_text($data['budget'] ?? '');
$timeline = clean_text($data['timeline'] ?? '');
$message  = clean_text($data['message'] ?? ($data['notes'] ?? ''));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

if ($name === '') {
    $name = 'Website Visitor';
}

$subjectLead = clean_header("[Blackroc Lead] {$source} — {$name}");

$rows = [
    'Source'   => $source,
    'Name'     => $name,
    'Email'    => $email,
    'Phone'    => $phone ?: 'Not provided',
    'Company'  => $company ?: 'Not provided',
    'Website'  => $website ?: 'Not provided',
    'Service'  => $service ?: 'General Enquiry',
    'Budget'   => $budget ?: 'To be discussed',
    'Timeline' => $timeline ?: 'Flexible',
    'Message'  => $message ?: 'No additional message provided.',
    'IP'       => $_SERVER['REMOTE_ADDR'] ?? 'Unknown',
];

$htmlBody = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">'
    . '<div style="background:#07090F;color:#ffffff;padding:24px 28px;border-bottom:3px solid #0058FF;">'
    . '<h2 style="margin:0;font-size:20px;">New Enquiry &mdash; Blackroc Agency</h2>'
    . '<p style="margin:6px 0 0;color:#93C5FD;font-size:13px;">Received via ' . htmlspecialchars($source, ENT_QUOTES, 'UTF-8') . '</p>'
    . '</div>'
    . '<table style="width:100%;border-collapse:collapse;background:#ffffff;">';

$textBody = "New Enquiry - Blackroc Agency\n====================================\n";
foreach ($rows as $label => $val) {
    $safeVal = nl2br(htmlspecialchars($val, ENT_QUOTES, 'UTF-8'));
    $htmlBody .= '<tr>'
        . '<td style="padding:11px 20px;border-bottom:1px solid #f1f5f9;font-weight:bold;color:#0B0C0D;width:140px;vertical-align:top;font-size:13px;">' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . '</td>'
        . '<td style="padding:11px 20px;border-bottom:1px solid #f1f5f9;color:#334155;font-size:13.5px;">' . $safeVal . '</td>'
        . '</tr>';
    $textBody .= "{$label}: {$val}\n";
}
$htmlBody .= '</table></div>';

/**
 * Raw RFC-5321 SMTP Client (Supports SSL 465 and STARTTLS 587)
 */
function smtp_read($fp) {
    $res = '';
    while ($line = fgets($fp, 515)) {
        $res .= $line;
        if (isset($line[3]) && $line[3] === ' ') {
            break;
        }
    }
    return $res;
}

function smtp_cmd($fp, $cmd, $expectPrefixes = ['2', '3']) {
    fwrite($fp, $cmd . "\r\n");
    $res = smtp_read($fp);
    $ok = false;
    foreach ($expectPrefixes as $p) {
        if (strpos($res, $p) === 0) {
            $ok = true;
            break;
        }
    }
    if (!$ok) {
        throw new Exception("SMTP error on '{$cmd}': {$res}");
    }
    return $res;
}

function send_via_smtp($toEmail, $replyToEmail, $replyToName, $subject, $html, $text) {
    $ctx = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false,
        ],
    ]);

    $fp = @stream_socket_client('ssl://' . SMTP_HOST . ':' . SMTP_PORT, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
    $useTlsUpgrade = false;
    if (!$fp) {
        $fp = @stream_socket_client('tcp://' . SMTP_HOST . ':587', $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
        $useTlsUpgrade = true;
    }
    if (!$fp) {
        throw new Exception("Could not connect to Hostinger SMTP: {$errstr} ({$errno})");
    }

    stream_set_timeout($fp, 15);
    $greet = smtp_read($fp);
    if (strpos($greet, '220') !== 0) {
        fclose($fp);
        throw new Exception("SMTP greeting failed: {$greet}");
    }

    $domain = $_SERVER['HTTP_HOST'] ?? 'blackrocagency.co.uk';
    $domain = preg_replace('/[^a-zA-Z0-9\.-]/', '', $domain) ?: 'blackrocagency.co.uk';

    smtp_cmd($fp, "EHLO {$domain}", ['250']);

    if ($useTlsUpgrade) {
        smtp_cmd($fp, 'STARTTLS', ['220']);
        if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            fclose($fp);
            throw new Exception('TLS negotiation failed.');
        }
        smtp_cmd($fp, "EHLO {$domain}", ['250']);
    }

    smtp_cmd($fp, 'AUTH LOGIN', ['334']);
    smtp_cmd($fp, base64_encode(SMTP_USER), ['334']);
    smtp_cmd($fp, base64_encode(SMTP_PASS), ['235']);

    smtp_cmd($fp, 'MAIL FROM:<' . SMTP_USER . '>', ['250']);
    smtp_cmd($fp, 'RCPT TO:<' . $toEmail . '>', ['250', '251']);
    smtp_cmd($fp, 'DATA', ['354']);

    $boundary = 'b_' . bin2hex(random_bytes(12));
    $headers = [
        'Date: ' . date('r'),
        'From: "' . MAIL_FROM_NAME . '" <' . SMTP_USER . '>',
        'To: <' . $toEmail . '>',
        'Reply-To: "' . clean_header($replyToName) . '" <' . clean_header($replyToEmail) . '>',
        'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=',
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        'X-Mailer: Blackroc-Mailer/1.0',
    ];

    $body = implode("\r\n", $headers) . "\r\n\r\n"
        . "--{$boundary}\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($text)) . "\r\n"
        . "--{$boundary}\r\n"
        . "Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html)) . "\r\n"
        . "--{$boundary}--\r\n.";

    smtp_cmd($fp, $body, ['250']);
    fwrite($fp, "QUIT\r\n");
    fclose($fp);
}

try {
    send_via_smtp(MAIL_TO, $email, $name, $subjectLead, $htmlBody, $textBody);

    // Auto-reply receipt to the prospective client
    $ackSubj = clean_header('Thank you for contacting Blackroc Agency — Enquiry Received');
    $safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
    $ackHtml = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">'
        . '<div style="background:#07090F;color:#ffffff;padding:24px 28px;border-bottom:3px solid #0058FF;">'
        . '<h2 style="margin:0;font-size:20px;">We&rsquo;ve received your enquiry</h2>'
        . '<p style="margin:6px 0 0;color:#93C5FD;font-size:13px;">Blackroc Agency &bull; 13 Carr Street, Preston, PR1 4HR</p>'
        . '</div>'
        . '<div style="padding:26px 28px;color:#1e293b;font-size:14.5px;line-height:1.6;background:#ffffff;">'
        . "<p>Hi {$safeName},</p>"
        . '<p>Thank you for reaching out to Blackroc Agency. Our Preston strategy and engineering team has received your project details and will respond within <strong>24 hours</strong> (Monday&ndash;Friday, 9:00 AM &ndash; 6:00 PM GMT).</p>'
        . '<p>Need immediate assistance? Call <a href="tel:+447337135036" style="color:#0058FF;font-weight:bold;">+44 7337 135036</a> or reply directly to this email.</p>'
        . '<p style="margin-top:22px;font-weight:bold;color:#07090F;">Best regards,<br/>Blackroc Agency UK</p>'
        . '</div></div>';
    $ackText = "Hi {$name},\n\nThank you for contacting Blackroc Agency. We have received your enquiry and will respond within 24 hours.\n\nDirect Phone: +44 7337 135036\n13 Carr Street, Preston, PR1 4HR, United Kingdom\n";

    @send_via_smtp($email, MAIL_TO, MAIL_FROM_NAME, $ackSubj, $ackHtml, $ackText);

    echo json_encode(['ok' => true, 'message' => 'Thank you! Your enquiry has been sent successfully. Our Preston team will respond within 24 hours.']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Unable to send email right now. Please call +44 7337 135036 or email info@blackrocagency.co.uk directly.']);
}
