import random
class Player:
   def __init__(self, name, school, is_seed):
       self.name = name              # 選手姓名（用戶輸入）
       self.school = school          # 所屬學校
       self.is_seed = is_seed        # 是否為種子選手
# 獲取參賽學校數量
print("=== 校際中國象棋比賽 ===")
while True:
   try:
       how_many_schools_input = input("請輸入參加的學校數量：")
       how_many_schools = int(how_many_schools_input)
       if how_many_schools <= 0:
           print("學校數量必須為正整數，請重新輸入。")
           continue
       break
   except ValueError:
       print("請輸入有效的整數，請重新輸入。")
all_players = []  # 存儲所有選手
# 輸入各學校和選手資訊
for school_informations in range(how_many_schools):
   school = input(f"\n請輸入第{school_informations+1}所學校的名字：")
   while True:
       try:
           player_count_input = input(f"請輸入{school}派出的選手數量（最多2人）：")
           player_count = int(player_count_input)
           if player_count < 0 or player_count > 2:
               print("選手數量必須在0到2人之間，請重新輸入。")
               continue
           break
       except ValueError:
           print("請輸入有效的整數，請重新輸入。")
   for player_informations in range(player_count):
       # 輸入選手姓名
       player_name = input(f"請輸入{school}第{player_informations+1}位選手的名字：")
       # 輸入是否為種子選手
       is_seed = input(f"{player_name}是否為種子選手（y/n）：").lower() == "y"
       # 創建選手物件並存儲
       player = Player(player_name, school, is_seed)
       all_players.append(player)
# 計算總選手數，並確定比賽所需的2的冪次人數
total_players = len(all_players)
m = 1
while m < total_players:
   m *= 2
byes_needed = m - total_players  # 需輪空的數量
# 添加輪空標記（None表示輪空）
for _ in range(byes_needed):
   all_players.append(None)
# 生成第一輪對陣表（確保種子選手不提前相遇）
max_attempts = 10
first_round = []
valid_draw = False
attempts = 0
while not valid_draw and attempts < max_attempts:
   random.shuffle(all_players)
   first_round = [(all_players[i], all_players[i+1]) for i in range(0, len(all_players), 2)]
   # 檢查是否有兩個種子選手對陣
   valid_draw = True
   for p1, p2 in first_round:
       if p1 and p2 and p1.is_seed and p2.is_seed:
           valid_draw = False
           break
   attempts = 1 + attempts
# 開始比賽模擬
current_round = first_round
round_num = 1
while len(current_round) > 1:
   print(f"\n===== 第{round_num}輪比賽 =====")
   next_round_players = []
   for match_informations, (p1, p2) in enumerate(current_round):
       print(f"比賽 {match_informations+1}:")
       # 處理輪空情況
       if p1 is None:
           print(f"  {p2.name} 輪空，直接晉級")
           next_round_players.append(p2)
           continue
       if p2 is None:
           print(f"  {p1.name} 輪空，直接晉級")
           next_round_players.append(p1)
           continue
       # 顯示對陣雙方資訊（包含姓名、學校、種子身份）
       seed_information_No1 = "種子" if p1.is_seed else "非種子"
       seed_information_No2 = "種子" if p2.is_seed else "非種子"
       print(f"  選手1: {p1.name}（{p1.school}，{seed_information_No1}）")
       print(f"  選手2: {p2.name}（{p2.school}，{seed_information_No2}）")
       # 選擇勝者
       winner = input("請輸入勝者（輸入1選選手1，輸入2選選手2）：")
       if winner == "1":
           next_round_players.append(p1)
           print(f"  {p1.name} 獲勝，晉級下一輪")
       else:
           next_round_players.append(p2)
           print(f"  {p2.name} 獲勝，晉級下一輪")
   # 生成下一輪對陣
   current_round = []
   for i in range(0, len(next_round_players), 2):
       if i + 1 < len(next_round_players):
           current_round.append( (next_round_players[i], next_round_players[i+1]) )
       else:
           current_round.append( (next_round_players[i], None) )
   round_num = round_num + 1
# 宣布冠軍
champion = current_round[0][0]
print(f"\n===== 比賽結束 =====")
print(f"冠軍是：{champion.name}（來自{champion.school}）")