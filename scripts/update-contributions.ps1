# Refreshes data/contributions.js from GitHub (needs the gh CLI, logged in).
$q = 'query{user(login:"dtw-code"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}'
$raw = gh api graphql -f query=$q | ConvertFrom-Json
$cal = $raw.data.user.contributionsCollection.contributionCalendar
$lv = @{ NONE = 0; FIRST_QUARTILE = 1; SECOND_QUARTILE = 2; THIRD_QUARTILE = 3; FOURTH_QUARTILE = 4 }
$weeks = foreach ($w in $cal.weeks) { ,@(foreach ($d in $w.contributionDays) { ,@($d.date, $d.contributionCount, $lv[$d.contributionLevel]) }) }
$json = @{ total = $cal.totalContributions; weeks = @($weeks) } | ConvertTo-Json -Depth 6 -Compress
Set-Content -Encoding utf8 -Path "$PSScriptRoot/../data/contributions.js" -Value "window.CONTRIBUTIONS = $json;"
