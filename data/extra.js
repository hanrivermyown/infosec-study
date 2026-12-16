/* 추가 학습 유형: 계산 훈련(CALC, 매번 숫자가 바뀜), 명령어·설정 빈칸(CMDS) */
(function () {
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function oct3(n) { return ('00' + n.toString(8)).slice(-3); }
  function won(n) { return n.toLocaleString('ko-KR'); }
  window.CALC = {
    kinds: ['권한 숫자', 'umask', '서브넷', 'ALE', '키의 개수'],
    make: function (k) {
      var a, b, c, p, n;
      if (k === 0) {
        var v = [pick([4, 5, 6, 7]), pick([0, 1, 4, 5, 6, 7]), pick([0, 1, 4, 5])];
        var str = v.map(function (x) { return (x & 4 ? 'r' : '-') + (x & 2 ? 'w' : '-') + (x & 1 ? 'x' : '-'); }).join('');
        return { q: '권한 ' + str + ' 를 8진수 세 자리로 쓰면?', ans: v.join(''), e: 'r=4, w=2, x=1. 세 자리씩 더하면 ' + v.join('') };
      }
      if (k === 1) {
        var m = pick([2, 7, 18, 23, 63]), dir = Math.random() < .5, base = dir ? 511 : 438, r = oct3(base & ~m);
        return { q: 'umask가 ' + oct3(m) + ' 일 때 새로 만든 ' + (dir ? '디렉터리' : '일반 파일') + '의 권한은? (세 자리)', ans: r, e: (dir ? '디렉터리는 777' : '일반 파일은 666') + '에서 ' + oct3(m) + ' 에 해당하는 권한 비트를 제거하면 ' + r + '. (단순 뺄셈이 아니라 비트 제거)' };
      }
      if (k === 2) {
        p = pick([24, 25, 26, 27, 28, 29, 30]); n = Math.pow(2, 32 - p) - 2;
        return { q: '192.168.10.0/' + p + ' 네트워크에서 호스트에 할당할 수 있는 주소는 몇 개?', ans: String(n), e: '2^(32−' + p + ') − 2 = ' + n + '. 네트워크 주소와 브로드캐스트 주소를 뺀다.' };
      }
      if (k === 3) {
        a = pick([1000, 2000, 4000, 5000, 8000]); b = pick([0.1, 0.2, 0.25, 0.5]); c = pick([2, 3, 4, 5]); n = Math.round(a * b * c);
        return { q: '자산가치 ' + won(a) + '만 원, 노출계수(EF) ' + b + ', 연간발생률(ARO) ' + c + '. ALE는 몇 만 원? (숫자만)', ans: String(n), e: 'SLE = ' + won(a) + ' × ' + b + ' = ' + won(a * b) + '만 원, ALE = SLE × ' + c + ' = ' + won(n) + '만 원.' };
      }
      a = pick([6, 8, 10, 12, 15, 20]);
      if (Math.random() < .5) return { q: a + '명이 서로 1:1로 대칭키 통신을 하려면 필요한 키는 몇 개?', ans: String(a * (a - 1) / 2), e: 'n(n−1)/2 = ' + a + '×' + (a - 1) + '/2 = ' + a * (a - 1) / 2 };
      return { q: a + '명이 공개키 방식으로 통신하려면 필요한 키는 총 몇 개? (공개키+개인키)', ans: String(2 * a), e: '1인당 키 한 쌍이므로 2n = ' + 2 * a };
    },
    check: function (item, text) { return String(text).replace(/[,\s개만원]/g, '') === item.ans; }
  };
  function C(q, code, ans, e) { return { id: 'cmd-' + (++seq), type: 'short', q: q, code: code, ans: ans, e: e }; }
  var seq = 0;
  window.CMDS = [
    C('SetUID가 설정된 파일 찾기', 'find / -perm -____ -type f', ['4000'], 'SetUID는 4000, SetGID는 2000, Sticky는 1000.'),
    C('SetGID가 설정된 파일 찾기', 'find / -perm -____ -type f', ['2000'], 'SetGID는 2000.'),
    C('모두가 쓰되 본인 파일만 지울 수 있는 공용 폴더', 'chmod ____ /shared', ['1777'], '1(Sticky) + 777.'),
    C('로그 파일을 실시간으로 지켜보기', 'tail -__ /var/log/secure', ['f'], '-f(follow)는 추가되는 줄을 계속 출력한다.'),
    C('로그인 실패 기록 조회', '______ -f /var/log/btmp', ['lastb'], 'lastb는 btmp를 읽는다.'),
    C('현재 계정의 예약 작업 목록 보기', 'crontab -__', ['l'], '-l은 목록, -e는 편집.'),
    C('root 원격 로그인 차단 (sshd_config)', 'PermitRootLogin ____', ['no'], '변경 후 sshd를 다시 읽어들여야 적용된다.'),
    C('Telnet(23) 접속 패킷을 응답 없이 버리기', 'iptables -A INPUT -p tcp --dport 23 -j ____', ['drop'], 'DROP은 응답 없이 폐기, REJECT는 거부 응답을 보낸다.'),
    C('특정 IP에서 들어오는 패킷 차단', 'iptables -A ____ -s 203.0.113.5 -j DROP', ['input'], '서버로 들어오는 패킷은 INPUT 체인.'),
    C('SYN Cookie 켜기', 'sysctl -w net.ipv4.tcp_______=1', ['syncookies'], 'net.ipv4.tcp_syncookies=1'),
    C('반열린 연결 확인', 'netstat -an | grep ______', ['syn_recv', 'syn_rcvd'], 'SYN_RECV가 대량이면 SYN Flood를 의심한다.'),
    C('ARP 캐시 확인', 'arp -__', ['a'], '같은 MAC이 여러 IP에 보이면 스푸핑을 의심한다.'),
    C('TCP half-open 스캔', 'nmap -s__ 10.0.0.5', ['s'], '-sS는 SYN 스캔.'),
    C('Snort: 페이로드에 특정 문자열이 있을 때 경보', 'alert tcp any any -> any 80 (______:"/etc/passwd"; sid:1000001;)', ['content'], 'content 옵션이 페이로드 문자열을 검사한다.'),
    C('Apache: 디렉터리 목록 노출 끄기', 'Options -______', ['indexes'], 'Indexes를 빼면 디렉터리 리스팅이 꺼진다.'),
    C('Apache: 응답 헤더의 버전 정보 최소화', 'ServerTokens ____', ['prod', 'productonly'], 'ServerTokens Prod는 제품명만 노출한다.'),
    C('스크립트가 세션 쿠키를 읽지 못하게 하기', 'Set-Cookie: SID=abc; Secure; ________', ['httponly'], 'HttpOnly 속성.'),
    C('파일의 SHA-256 해시 계산', 'openssl dgst -______ backup.tar', ['sha256'], '무결성 확인에 쓴다.'),
    C('계정 잠그기', '______ -l guest', ['passwd'], 'passwd -l 계정. 해제는 -u.'),
    C('열려 있는 80번 포트를 쓰는 프로세스 찾기', '____ -i :80', ['lsof'], 'lsof -i :포트번호')
  ];
})();
