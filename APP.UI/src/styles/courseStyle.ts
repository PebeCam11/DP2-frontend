export const courseStyle = {
  groundTitle: {
    fontSize: "16px",
    color: "blue",
    maxHeight: "auto",
    padding: "20px 20px 20px 20px",
  } as const,
  selectTitle: {
    width: "137px",
    height: "50px",
    textAlign: "center",
    
    fontSize: "25px",
    fontWeight: "500",
    border: "0px",
    borderBottom: "2px solid black",
  } as const,
  groundCard: {
    width: "90%",
    height: "90%",
    padding: "10px 10px 10px 10px",
  } as const,
  card: {
    width: "120px",
  } as const,
  subCard: {
    maxWidth: "276px",
    minWidth: "276px",
    marginLeft: "0px",
    borderRadius: "8px 8px var(--none, 0px) var(--none, 0px)",
    border: "1px solid rgba(148, 155, 166, 0.50)",
  } as const,
  subCardTitle: {
    with:"100%",
    borderRadius: "7px 7px var(--none, 0px) var(--none, 0px)",
    background:
      "lightgray url(https://s3-alpha-sig.figma.com/img/3b18/a912/9b8dc28a81aa1f7e52903276652b8488?Expires=1696204800&Signature=FmMgZovcU~brz~H8-TXoTZ9UkhGk2ojdTDNRl2nvWFEKV6fQVIB-nOL8zcLBQPM1WCMettz8emyfjbkxTk9tdgISpSxbldr8cdkaJP40TiOFl29kH2feMOilrxcGAxAD4xoNVJF3eQ8~-9DQRFlajZN3tfvv7xc4amEk9luJD~7d-eMjd4ZDpf95CMDRJl5gPkimE5CSaxJGlOM8buN4IJl0YvYiAQrdvnv6HzN~HyUks0XFD7dF1iCHheUBm3uTyLcxs7PIQww6dpvkjStYotWPC0~oVx-TiA3zhSP9zQI1xamFeDoQ0NWM1biubTJHR~I5T7U~C4h7CAbOhZEhNg__&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4) no-repeat",
    backgroundPosition: "top",
    backgroundSize: "cover",
    padding: "5px 0px 5px 0px",
  } as const,
  subCardTitle1: {
    
    fontSize: "20px",
    fontWeight: "600",
    color: "#FFF",
    marginLeft: "10px",
    textAlign:"left",
  } as const,
  subCardTitle2: {
    
    fontSize: "15px",
    fontWeight: 400,
    marginLeft: "10px",
    color: "#FFF",
    textAlign:"left",
  } as const,
  subCardGroundImage: {
    marginTop: "8px",
    marginRight: "10px",
  } as const,
  subCardImagen: {
    width: "50px",
    height: "52.885px",
    borderRadius: "var(--none, 52.885px)",
  } as const,
  subCardGroundDescription: {
    paddingLeft: "10px",
    paddingRight: "10px",
    fontSize: "13px",
    fontWeight: 400,
    marginTop: "20px",
    height:"110px"
  } as const,
  subCardButton: {
    backgroundColor: "#FFF",
    border: "0px",
    cursor: "pointer",
  } as const,
  courseGround: {
    padding: "5px 10px 10px 10px",
  } as const,
  courseTitle: {
    fontSize: "20px",
    fontWeight: "700",
    marginRight: "574px",
  } as const,
  courseButtonAssignment: {
    width: "267px",
    height: "40px",
    padding: "6px 16px",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: "500",
    borderRadius: "var(--borderRadius, 4px)",
    border: "1px solid var(--Primary, #1C2536)",
    backgroundColor: "#FFF",
    cursor: "pointer",
    marginRight: "25px",
  } as const,
  courseButtonCreate: {
    width: "127px",
    height: "40px",
    padding: "6px 16px",
    alignItems: "center",
    justifyContent: "center",
    
    fontSize: "14px",
    fontWeight: "500",
    color: "#FFF",
    backgroundColor: "#000",
    borderRadius: "var(--borderRadius, 4px)",
    boxShadow:
      "0px 3px 1px -2px rgba(0, 0, 0, 0.20), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)",
    cursor: "pointer",
  } as const,
  courseSelect: {
    width: "207px",
    height: "40px",
    padding: "6px 16px",
    borderRadius: "var(--borderRadius, 4px)",
    border: "1px solid var(--Primary, #1C2536)",
  } as const,
  courseSubTitle: {
    
    fontSize: "15px",
    fontWeight: "500",
    marginTop: "10px",
    marginBottom: "10px",
  } as const,
  courseListCard: {
    height: "46px",
    fill: "#FFF",
    border: "1px solid rgba(148, 155, 166, 0.60)",
    filter:
      "drop-shadow(0px 1.600000023841858px 3.5999999046325684px rgba(0, 0, 0, 0.14)) drop-shadow(0px 0.30000001192092896px 0.8999999761581421px rgba(0, 0, 0, 0.10))",
    alignItems: "center",
    marginBottom: "14px",
    maxWidth:"auto",
    minWidth:"auto"
  } as const,
  courseListButtonEdit: {
    border: "0px",
    backgroundColor: "rgba(0, 0, 0, 0)",
    cursor: "pointer",
    height: "80%",
    marginRight: "17px",
  } as const,
  modalGround: {
    width: "100%",
    minHeight: "100vh",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    position: "absolute",
    top: "0",
    left: "0",
    right:"0",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: "1000",
  } as const,
  modalTextGround: {
    maxWidth: "auto", 
    minWidth: "320px", 
    maxHeight: "90vh",
    minHeight: "auto",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "15px 5px 15px 5px",
    backgroundColor: "white",
    marginTop: "5vh",
    marginLeft:"25vh",
  } as const,
  modalTitleCourse: {
    width: "100%",
    
  } as const,
  modalTextInputCourse: {
    width: "100%",
  } as const,
  modalButtonCourse: {
    display: "flex",
    justifyContent: "flex-end",
  } as const,
  modalCancelledCourse: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "var(--borderRadius, 4px)",
    border: "1px solid var(--Primary, #1C2536)",
    backgroundColor: "white",
    cursor: "pointer",
    
    color: "black",
    fontSize: "14px",
  } as const,
  modalSavedCourse: {
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "var(--borderRadius, 4px)",
    background: "var(--Primary, #1C2536)",
    boxShadow:
      "0px 3px 1px -2px rgba(0, 0, 0, 0.20), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12)",
    color: "white",
    
    fontSize: "14px",
  } as const,
  tabCourseInstruct:{
    
    fontSize: "12px",
    fontWeight: "500", 
    width:"120px"
  } as const,
  iconCourseInstruct:{
    backgroundColor:"#6365D9", 
    width:"30px", 
    height:"30px", 
    borderRadius:"30px",
  } as const,
  iconCourseInstructWhite:{
    backgroundColor:"#6365D9", 
    width:"40px", 
    height:"40px",
    border: "1px solid #FFFFFF",
    borderRadius:"40px",
  } as const,
  iconSendCommentWhite:{
    backgroundColor:"#FFFFFF", 
    width:"30px", 
    height:"30px",
    border: "1px solid #6365D9",
    borderRadius:"40px",
  } as const,
  deliverableCourseInstruct:{
    border:"1px solid rgba(148, 155, 166, 0.60)",
    borderRadius:"var(--borderRadius, 4px)",
    width:"301px",
    height:"201px",
    padding:"2px 5px 0px 10px",
  } as const,
  buttonCourseInstruct:{
    width: "242px",
    height: "40px",
    padding: "6px 16px",
    border:"1px solid var(--Primary, #1C2536)",
    borderRadius:"var(--borderRadius, 4px)",
    cursor: "pointer",
    backgroundColor:"#FFF",
    fontSize: "14px",
    fontWeight: "500",
    color:"black"
  } as const,
  buttonCourseExample:{
    width: "242px",
  } as const,
  
};
