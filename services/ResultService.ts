import api from "@/config/axios";
import { toast } from "react-toastify";
import { Result } from "@/types/Result";
export const getAllResults = async() => {
  try {
       const res = await api.get("/results");
       return res.data.data;  
  } catch (e: any) {
     console.error(e);
     toast.error(e || "ການໂຫລດຂໍ້ມູນລົ້ມເຫຼວ")
     throw e;
  }
}

export const createResult = async(result: Result) => {
  try {
      const res = await api.post("/results", result);
      toast.success("ການທຽບຍອດທຸລະກຳສຳເລັດແລ້ວ");
      return res.data.data;   
  } catch (e: any) {
     console.error(e);
     toast.error(e || "ການໂຫລດຂໍ້ມູນລົ້ມເຫຼວ")
     throw e; 
  }
}

export const deleteOldResults = async() => {
  try {
    const res = await api.delete("/expire-result");
    const deletedCount = Number(res.data.deletedCount || 0);
    toast.success(`ລຶບຂໍ້ມູນເກົ່າກວ່າ 7 ວັນສຳເລັດ (${deletedCount} ລາຍການ)`);
    return deletedCount;
  } catch (e: any) {
    console.error(e);
    const message = e?.response?.data?.message || "ການລຶບຂໍ້ມູນເກົ່າລົ້ມເຫຼວ";
    toast.error(message);
    throw e;
  }
}