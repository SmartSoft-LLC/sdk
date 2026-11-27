<?php

declare(strict_types=1);

$path = $argv[1] ?? dirname(__DIR__) . '/build/coverage/clover.xml';
if (!is_file($path)) {
    fwrite(STDERR, "Coverage report is missing: {$path}\n");
    exit(1);
}
$report = simplexml_load_file($path);
$metrics = $report === false ? null : ($report->project->metrics ?? null);
if ($metrics === null) {
    fwrite(STDERR, "Invalid Clover coverage report.\n");
    exit(1);
}
foreach (['statements' => 'coveredstatements', 'methods' => 'coveredmethods'] as $total => $covered) {
    $count = (int) $metrics[$total];
    $hit = (int) $metrics[$covered];
    if ($count === 0 || $hit !== $count) {
        fwrite(STDERR, "Coverage requirement failed: {$total} {$hit}/{$count}; expected 100%.\n");
        exit(1);
    }
    echo "{$total}: {$hit}/{$count} (100%)\n";
}
